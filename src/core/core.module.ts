import { Module } from '@nestjs/common';
import { DrizzleModule } from './db/db.module';
import { KafkaModule } from './kafka/kafka.module';

@Module({
  imports: [DrizzleModule, KafkaModule]
})
export class CoreModule {}