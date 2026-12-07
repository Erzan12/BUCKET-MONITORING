import { Body, Controller, Get, Param, ParseIntPipe, Post, Put } from '@nestjs/common';
import { FleetService } from './fleet.service';
import { CreateCompanyDto, CreateVesselDto, UpdateCompanyDto, UpdateVesselDto } from './dto/fleet.dto';

@Controller('api')
export class FleetController {
  constructor(private readonly fleetService: FleetService) {}

  @Get('vessels/:id')
  getVesselDetails(@Param('id', ParseIntPipe) id: number) {
    return this.fleetService.getVesselDetails(id);
  }

  @Post('vessels')
  createVessel(@Body() dto: CreateVesselDto) {
    return this.fleetService.createVessel(dto);
  }

  @Put('vessels/:id')
  updateVessel(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateVesselDto) {
    return this.fleetService.updateVessel(id, dto);
  }

  @Post('companies')
  createCompany(@Body() dto: CreateCompanyDto) {
    return this.fleetService.createCompany(dto);
  }

  @Put('companies/:id')
  updateCompany(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateCompanyDto) {
    return this.fleetService.updateCompany(id, dto);
  }
}
