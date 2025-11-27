import { Module } from '@nestjs/common';
import { CoreModule } from '../core/core.module';
import { BookingsModule } from './bookings/bookings.module';

@Module({
  imports: [BookingsModule],
})
export class ServicesModule {}