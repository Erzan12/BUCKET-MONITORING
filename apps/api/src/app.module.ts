import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { FleetModule } from './fleet/fleet.module';
import { BucketsModule } from './buckets/buckets.module';
import { TransfersModule } from './transfers/transfers.module';

@Module({
  imports: [PrismaModule, FleetModule, BucketsModule, TransfersModule],
})
export class AppModule {}
