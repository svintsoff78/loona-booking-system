/**
 * storeBookingSchema
 *
 * JSON Schema для создания нового бронирования.
 * Используется AjvValidationPipe через DTO `StoreBookingBodyDto`.
 *
 * Поля:
 * - `restaurantId` — число, идентификатор ресторана.
 * - `guests` — число гостей (минимум 1).
 * - `date` — строка в формате ISO date-time.
 *
 * Все поля обязательные.
 * Дополнительные свойства запрещены.
 */
export const storeBookingSchema = {
  type: 'object',
  properties: {
    restaurantId: { type: 'integer' },
    guests: { type: 'integer', minimum: 1 },
    date: { type: 'string', format: 'date-time' },
  },
  required: ['restaurantId', 'guests', 'date'],
  additionalProperties: false,
} as const;