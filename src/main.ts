import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { AjvValidationPipe } from './core/pipes/ajv.pipe';
import {
  FastifyAdapter,
  NestFastifyApplication,
} from '@nestjs/platform-fastify';
import { config } from 'dotenv';
config();

/**
 * Точка входа HTTP-приложения.
 *
 * Поднимает NestJS на базе Fastify:
 * - создаёт Fastify-адаптер;
 * - навешивает глобальный AjvValidationPipe для валидации body/params/query;
 * - запускает HTTP-сервер на указанном порту.
 *
 * Порт:
 * - Берётся из переменной окружения `PORT`;
 * - По умолчанию — 3000.
 *
 */
async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter(),
  );

  app.useGlobalPipes(new AjvValidationPipe());

  await app.listen(Number(process.env.PORT) || 3000, '0.0.0.0');
}

bootstrap();
