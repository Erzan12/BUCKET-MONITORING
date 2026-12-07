import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { TransfersService } from './transfers.service';
import { CreateTransferDto } from './dto/create-transfer.dto';

@Controller('api')
export class TransfersController {
  constructor(private readonly transfersService: TransfersService) {}

  @Post('transfers')
  executeTransfer(@Body() dto: CreateTransferDto) {
    return this.transfersService.executeTransfer(dto);
  }

  @Get('logs')
  getLogs(@Query('q') q?: string) {
    return this.transfersService.searchLogs(q);
  }
}
