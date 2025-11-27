import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { StoreBookingBodyDto } from '../dto/post/storeBooking/storeBooking.body.dto';
import { BookingsService } from '../services/bookings.service';
import { ShowBookingParamsDto } from '../dto/get/showBooking/showBooking.params.dto';

@Controller('bookings')
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {
  }

  @Post()
  async storeBooking(@Body() body: StoreBookingBodyDto) {
    return await this.bookingsService.createBooking(body);
  }

  @Get(':bookingId')
  async showBooking(@Param() params: ShowBookingParamsDto) {
    return await this.bookingsService.showBooking(params);
  }
}