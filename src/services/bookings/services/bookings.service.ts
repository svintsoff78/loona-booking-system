import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import type { Drizzle } from '../../../core/db/db.types';
import type { Producer } from 'kafkajs';
import { StoreBookingBodyDto } from '../dto/post/storeBooking/storeBooking.body.dto';
import { bookings } from '../../../db/schema/bookings.schema';
import { BookingStatus } from 'src/core/types/bookingStatus.enum';
import { ShowBookingParamsDto } from '../dto/get/showBooking/showBooking.params.dto';
import { eq } from 'drizzle-orm';

/**
 * BookingsService
 *
 * Сервис для работы с бронированиями:
 * - создание новой брони,
 * - просмотр существующей,
 * - публикация событий в Kafka.
 *
 * Работает поверх:
 * - PostgreSQL через drizzle-orm,
 * - Kafka (kafkajs) для асинхронной проверки доступности.
 *
 * Логика создания:
 * 1. Создаётся запись со статусом CREATED.
 * 2. В Kafka отправляется событие `booking.requested`.
 * 3. Консьюмер меняет статус на CHECKING/CONFIRMED/REJECTED.
 */
@Injectable()
export class BookingsService {
  constructor(
    @Inject('DRIZZLE') private readonly drizzle: Drizzle,
    @Inject('KAFKA_PRODUCER') private readonly producer: Producer,
  ) {}

  /**
   * Создание нового бронирования.
   *
   * Сохраняет запись в базе, ставит статус CREATED
   * и отправляет событие в Kafka для дальнейшей проверки.
   *
   * @param body Данные, прошедшие валидацию через StoreBookingBodyDto.
   */
  async createBooking(body: StoreBookingBodyDto) {
    const [booking] = await this.drizzle
      .insert(bookings)
      .values({
        restaurantId: body.restaurantId,
        guests: body.guests,
        date: new Date(body.date),
        status: BookingStatus.CREATED,
      })
      .returning();

    this.producer.send({
      topic: 'booking.requested',
      messages: [
        {
          key: String(booking.id),
          value: '',
        },
      ],
    });

    return booking;
  }

  /**
   * Получение одного бронирования по его ID.
   *
   * @param params DTO с bookingId, прошедший валидацию.
   *
   * @throws NotFoundException если бронь не найдена.
   */
  async showBooking(params: ShowBookingParamsDto) {
    const [booking] = await this.drizzle
      .select()
      .from(bookings)
      .where(eq(bookings.id, params.bookingId));

    if (!booking) throw new NotFoundException();

    return booking;
  }
}
