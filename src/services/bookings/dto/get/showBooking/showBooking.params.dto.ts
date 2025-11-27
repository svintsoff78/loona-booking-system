import { showBookingSchema } from './showBooking.schema';

/**
 * ShowBookingParamsDto
 *
 * DTO для параметров запроса при получении бронирования по ID.
 * Используется вместе с AjvValidationPipe — схема валидации
 * берётся из static-поля `schema`.
 *
 * Поля:
 * - `bookingId` — идентификатор брони, приходит как параметр маршрута.
 */
export class ShowBookingParamsDto {
  static schema = showBookingSchema;

  bookingId: number;
}
