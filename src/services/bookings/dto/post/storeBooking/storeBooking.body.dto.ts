import { storeBookingSchema } from './storeBooking.schema';

/**
 * StoreBookingBodyDto
 *
 * DTO для создания нового бронирования.
 * Сопровождается JSON Schema `storeBookingSchema`,
 * которую использует AjvValidationPipe.
 *
 * Поля:
 * - `restaurantId` — идентификатор ресторана.
 * - `guests` — количество гостей.
 * - `date` — дата и время бронирования в формате ISO (date-time).
 *
 * Все поля обязательные.
 */
export class StoreBookingBodyDto {
  static schema = storeBookingSchema;

  restaurantId: number;
  guests: number;
  date: string;
}