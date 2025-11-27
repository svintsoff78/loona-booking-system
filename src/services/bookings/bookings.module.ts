import { Module } from '@nestjs/common';
import { BookingsService } from './services/bookings.service';
import { BookingsConsumer } from './consumers/bookings.consumer';
import { BookingsController } from './controllers/bookings.controller';

@Module({
  controllers: [BookingsController],
  providers: [BookingsConsumer, BookingsService],
})
export class BookingsModule {}