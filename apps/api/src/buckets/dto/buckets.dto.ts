import {
  IsBoolean,
  IsEnum,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { LocationType } from '@prisma/client';

export const VALID_CONDITIONS = ['Good', 'Fair', 'Needs Repair', 'Damaged'] as const;

export class CreateBucketDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(32)
  bucketCode!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(64)
  serialTag!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  bucketType!: string;

  @IsNumber()
  @IsPositive()
  capacityM3!: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  tareWeightKg?: number;

  @IsOptional()
  @IsEnum(LocationType)
  locationType?: LocationType;

  @IsOptional()
  @IsInt()
  @Min(1)
  vesselId?: number | null;

  @IsOptional()
  @IsString()
  statusOverride?: string;

  @IsOptional()
  @IsIn(VALID_CONDITIONS)
  condition?: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  authorizedBy!: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;
}

export class UpdateBucketDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(32)
  bucketCode!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(64)
  serialTag!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  bucketType!: string;

  @IsNumber()
  @IsPositive()
  capacityM3!: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  tareWeightKg?: number;

  @IsIn(VALID_CONDITIONS)
  condition!: string;

  @IsOptional()
  @IsString()
  status?: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  authorizedBy!: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  remarks?: string;
}

export class ArchiveBucketDto {
  @IsBoolean()
  archive!: boolean;

  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  authorizedBy!: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  remarks?: string;
}
