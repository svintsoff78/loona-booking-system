import {
  ArgumentMetadata,
  BadRequestException,
  Injectable,
  PipeTransform,
} from '@nestjs/common';
import Ajv from 'ajv';
import addFormats from 'ajv-formats';

/**
 * AjvValidationPipe
 *
 * Глобальный валидатор, который проверяет:
 * - тело запроса (`@Body()`)
 * - параметры маршрута (`@Param()`)
 * - query-параметры (`@Query()`)
 *
 * через JSON Schema, описанную внутри DTO в static-поле `schema`.
 *
 * Принцип работы:
 * - Срабатывает для типов: `body`, `param`, `query`.
 * - Берёт `metatype.schema` у DTO-класса.
 * - Валидирует объект через Ajv.
 * - При `coerceTypes: true` автоматически приводит строки к числам/boolean,
 *   если этого требует схема.
 * - При ошибке выбрасывает BadRequestException с списком ошибок Ajv.
 *
 * @example DTO для body
 * ```ts
 * export class StoreBookingBodyDto {
 *   static schema = storeBookingSchema;
 *
 *   restaurantId: number;
 *   guests: number;
 *   date: string;
 * }
 * ```
 *
 * @example DTO для params
 * ```ts
 * export class ShowBookingParamsDto {
 *   static schema = showBookingSchema;
 *
 *   bookingId: number;
 * }
 * ```
 *
 * @example Подключение глобального пайпа в main.ts
 * ```ts
 * app.useGlobalPipes(new AjvValidationPipe());
 * ```
 */
@Injectable()
export class AjvValidationPipe implements PipeTransform {
  private readonly ajv: Ajv;

  constructor() {
    const ajv = new Ajv({
      strict: false,
      allErrors: true,
      coerceTypes: true,
    });

    addFormats(ajv);
    this.ajv = ajv;
  }

  transform(value: any, metadata: ArgumentMetadata) {
    // интересуют только body, params и query
    if (
      metadata.type !== 'body' &&
      metadata.type !== 'param' &&
      metadata.type !== 'query'
    ) {
      return value;
    }

    const metatype = metadata.metatype as any;
    const schema = metatype?.schema;

    // если у DTO нет schema – ничего не валидируем
    if (!schema) {
      return value;
    }

    const validate = this.ajv.compile(schema);
    const valid = validate(value);

    if (!valid) {
      throw new BadRequestException({
        message: 'Validation failed',
        errors: validate.errors,
      });
    }

    return value;
  }
}
