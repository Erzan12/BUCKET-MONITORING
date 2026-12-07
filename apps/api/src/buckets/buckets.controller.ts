import { Body, Controller, Get, Param, ParseIntPipe, Post, Put } from '@nestjs/common';
import { BucketsService } from './buckets.service';
import { ArchiveBucketDto, CreateBucketDto, UpdateBucketDto } from './dto/buckets.dto';

@Controller('api')
export class BucketsController {
  constructor(private readonly bucketsService: BucketsService) {}

  @Get('health')
  health() {
    return {
      status: 'ok',
      stack: 'NestJS + Prisma + Supabase PostgreSQL',
      timestamp: new Date().toISOString(),
    };
  }

  @Get('state')
  getDashboardState() {
    return this.bucketsService.getDashboardState();
  }

  @Get('buckets/:id')
  getBucketDetails(@Param('id', ParseIntPipe) id: number) {
    return this.bucketsService.getBucketDetails(id);
  }

  @Post('buckets')
  createBucket(@Body() dto: CreateBucketDto) {
    return this.bucketsService.createBucket(dto);
  }

  @Put('buckets/:id')
  updateBucket(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateBucketDto) {
    return this.bucketsService.updateBucket(id, dto);
  }

  @Post('buckets/:id/archive')
  archiveBucket(@Param('id', ParseIntPipe) id: number, @Body() dto: ArchiveBucketDto) {
    return this.bucketsService.toggleArchiveBucket(id, dto);
  }
}
