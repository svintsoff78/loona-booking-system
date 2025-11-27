import { Global, Module } from '@nestjs/common';
import { Kafka, Producer } from 'kafkajs';

/**
 * KafkaModule
 *
 * Глобальный модуль, который создаёт и экспортирует Kafka Producer
 * на базе kafkajs.
 *
 * Что делает:
 * - Создаёт singleton-producer с clientId "loona-api".
 * - Подключается к брокеру при запуске приложения.
 * - Экспортирует провайдер 'KAFKA_PRODUCER' для инъекции.
 *
 * @example Инъекция в сервис
 * ```ts
 * import { Inject, Injectable } from '@nestjs/common';
 * import type { Producer } from 'kafkajs';
 *
 * @Injectable()
 * export class BookingsService {
 *   constructor(
 *     @Inject('KAFKA_PRODUCER')
 *     private readonly producer: Producer,
 *   ) {}
 * }
 * ```
 *
 * @example Отправка сообщения в топик
 * ```ts
 * await this.producer.send({
 *   topic: 'booking.requested',
 *   messages: [
 *     { key: String(booking.id), value: '' },
 *   ],
 * });
 * ```
 */
@Global()
@Module({
  providers: [
    {
      provide: 'KAFKA_PRODUCER',
      useFactory: async (): Promise<Producer> => {
        const kafka = new Kafka({
          clientId: 'loona-api',
          brokers: [`${process.env.KAFKA_HOST}:${process.env.KAFKA_PORT}`], // твой брокер
        });

        const producer = kafka.producer();
        await producer.connect();

        return producer;
      },
    },
  ],
  exports: ['KAFKA_PRODUCER'],
})
export class KafkaModule {}
