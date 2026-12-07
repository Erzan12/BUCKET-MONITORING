import { IsBoolean, IsIn, IsInt, IsNotEmpty, IsOptional, IsString, MaxLength, Min } from 'class-validator';

export class CreateCompanyDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  name!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(12)
  code!: string;
}

export class UpdateCompanyDto {
  @IsOptional()
  @IsString()
  @MaxLength(120)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(12)
  code?: string;

  @IsOptional()
  @IsBoolean()
  isArchived?: boolean;
}

export class CreateVesselDto {
  @IsInt()
  @Min(1)
  companyId!: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  name!: string;

  @IsOptional()
  @IsIn(['M/V', 'M/T', 'Barge', 'Other'])
  vesselType?: string;

  @IsOptional()
  @IsString()
  @MaxLength(32)
  callSign?: string;
}

export class UpdateVesselDto {
  @IsOptional()
  @IsInt()
  @Min(1)
  companyId?: number;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  name?: string;

  @IsOptional()
  @IsIn(['M/V', 'M/T', 'Barge', 'Other'])
  vesselType?: string;

  @IsOptional()
  @IsString()
  @MaxLength(32)
  callSign?: string;

  @IsOptional()
  @IsBoolean()
  isArchived?: boolean;
}
