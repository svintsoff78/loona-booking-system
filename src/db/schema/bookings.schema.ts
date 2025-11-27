import {
  pgTable,
  serial,
  integer,
  timestamp,
  varchar,
  index,
} from 'drizzle-orm/pg-core';
import { BookingStatus } from '../../core/types/bookingStatus.enum';

/**
 * Таблица `bookings`
 *
 * Хранит бронирования для ресторанов. Используется API-сервисом,
 * Kafka-процессором и валидацией доступности слотов.
 *
 * Структура:
 * - `id` — первичный ключ, автоинкремент.
 * - `restaurantId` — ID ресторана, на который создаётся бронь.
 * - `guests` — количество гостей.
 * - `date` — дата и время бронирования (timestamp).
 * - `status` — текущий статус брони (см. BookingStatus).
 *
 * Индексы:
 * - `idx_bookings_restaurant_id` — ускоряет поиск броней по ресторану.
 *
 */
export const bookings = pgTable(
  'bookings',
  {
    id: serial('id').primaryKey(),
    restaurantId: integer('restaurant_id').notNull(),
    guests: integer('guests').notNull(),
    date: timestamp('date', { withTimezone: false }).notNull(),
    status: varchar('status', { length: 32 })
      .notNull()
      .default(BookingStatus.CREATED),
  },
  (table) => ({
    restaurantIdIdx: index('idx_bookings_restaurant_id').on(table.restaurantId),
  }),
);
