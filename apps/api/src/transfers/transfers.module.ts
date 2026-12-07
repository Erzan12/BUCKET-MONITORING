import { Module } from '@nestjs/common';
import { BucketsModule } from '../buckets/buckets.module';
import { TransfersController } from './transfers.controller';
import { TransfersService } from './transfers.service';

@Module({
  imports: [BucketsModule],
  controllers: [TransfersController],
  providers: [TransfersService],
})
export class TransfersModule {}
