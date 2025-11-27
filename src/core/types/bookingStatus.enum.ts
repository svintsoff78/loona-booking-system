/**
 * BookingStatus
 *
 * Статусы бронирования, которые проходят через весь жизненный цикл запроса:
 *
 * - `CREATED` — бронь создана, но ещё не проверена.
 * - `CHECKING_AVAILABILITY` — консьюмер проверяет доступность слота.
 * - `CONFIRMED` — время свободно, бронь подтверждена.
 * - `REJECTED` — слот занят, бронь отклонена.
 *
 * Используется как строковый enum:
 * - в drizzle-схеме таблицы,
 * - в сервисах при обновлении статуса,
 * - в Kafka-сообщениях.
 */
export const BookingStatus = {
  CREATED: 'CREATED',
  CHECKING_AVAILABILITY: 'CHECKING_AVAILABILITY',
  CONFIRMED: 'CONFIRMED',
  REJECTED: 'REJECTED',
} as const;
