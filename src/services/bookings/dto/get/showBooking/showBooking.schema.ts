/**
 * showBookingSchema
 *
 * JSON Schema для валидации параметров запроса при получении
 * бронирования по идентификатору.
 *
 * Проверяет:
 * - `bookingId` — целое число.
 *
 * Требования:
 * - Поле обязательно.
 * - Другие параметры не допускаются.
 *
 * Используется AjvValidationPipe совместно с DTO `ShowBookingParamsDto`.
 */
export const showBookingSchema = {
  type: 'object',
  properties: {
    bookingId: { type: 'integer' },
  },
  required: ['bookingId'],
  additionalProperties: false,
} as const;