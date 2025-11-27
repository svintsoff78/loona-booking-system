import {
  Inject,
  Injectable,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { Kafka } from 'kafkajs';
import type { Drizzle } from '../../../core/db/db.types';
import { bookings } from '../../../db/schema/bookings.schema';
import { BookingStatus } from '../../../core/types/bookingStatus.enum';
import { and, eq, ne } from 'drizzle-orm';

/**
 * BookingsConsumer
 *
 * Kafka-консьюмер, который слушает топик `booking.requested`
 * и управляет жизненным циклом бронирований.
 *
 * Логика обработки события:
 * 1. Читает `bookingId` из ключа сообщения.
 * 2. Ищет бронь в базе.
 * 3. Ставит статус CHECKING_AVAILABILITY.
 * 4. Проверяет, не занято ли то же время в том же ресторане.
 * 5. Выставляет статус CONFIRMED или REJECTED.
 *
 * Консьюмер работает постоянно, автоматически вызываясь
 * при поступлении новых сообщений в Kafka.
 */
@Injectable()
export class BookingsConsumer implements OnModuleInit, OnModuleDestroy {
  private readonly kafka = new Kafka({
    clientId: 'loona-booking-consumer',
    brokers: [`${process.env.KAFKA_HOST}:${process.env.KAFKA_PORT}`],
  });

  private readonly consumer = this.kafka.consumer({
    groupId: 'booking-checker',
  });

  constructor(@Inject('DRIZZLE') private readonly drizzle: Drizzle) {}

  /**
   * Инициализация Kafka-консьюмера.
   *
   * Подключается к брокеру, подписывается на топик
   * и запускает основной цикл обработки сообщений.
   *
   * Этот метод вызывается Nest автоматически при запуске модуля.
   */
  async onModuleInit() {
    await this.consumer.connect();
    await this.consumer.subscribe({
      topic: 'booking.requested',
      fromBeginning: false,
    });

    await this.consumer.run({
      /**
       * Основной обработчик сообщения Kafka.
       *
       * Ожидает, что в `key` находится bookingId.
       *
       * Алгоритм:
       * 1. bookingId = Number(key)
       * 2. Проверка существования записи
       * 3. Смена статуса → CHECKING_AVAILABILITY
       * 4. Поиск конфликтующих броней
       * 5. Если конфликтов нет → CONFIRMED
       * 6. Иначе → REJECTED
       */
      eachMessage: async ({ message }) => {
        const key = message.key?.toString();

        if (!key) return;

        const bookingId = Number(key);

        if (!bookingId) return;

        const [booking] = await this.drizzle
          .select()
          .from(bookings)
          .where(eq(bookings.id, bookingId));

        if (!booking) {
          console.error('Booking not found:', bookingId);
          return;
        }

        // 1. Ставим статус CHECKING_AVAILABILITY
        await this.drizzle
          .update(bookings)
          .set({ status: BookingStatus.CHECKING_AVAILABILITY })
          .where(eq(bookings.id, bookingId));

        // 2. Проверяем конкурирующие брони
        const existingBooking = await this.drizzle
          .select()
          .from(bookings)
          .where(
            and(
              eq(bookings.restaurantId, booking.restaurantId),
              eq(bookings.date, booking.date),
              ne(bookings.status, BookingStatus.REJECTED),
              ne(bookings.id, bookingId),
            ),
          );

        // 3. Итоговый статус
        await this.drizzle
          .update(bookings)
          .set({
            status:
              existingBooking.length === 0
                ? BookingStatus.CONFIRMED
                : BookingStatus.REJECTED,
          })
          .where(eq(bookings.id, bookingId));
      },
    });
  }

  /**
   * Отключение консьюмера.
   *
   * Аккуратно закрывает соединение с Kafka при завершении работы приложения.
   */
  async onModuleDestroy() {
    await this.consumer.disconnect();
  }
}
