import {
  IsDateString,
  IsEnum,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { LocationType } from '@prisma/client';
import { VALID_CONDITIONS } from '../../buckets/dto/buckets.dto';

export class CreateTransferDto {
  @IsInt()
  @Min(1)
  bucketId!: number;

  @IsEnum(LocationType)
  toLocationType!: LocationType;

  @IsOptional()
  @IsInt()
  @Min(1)
  toVesselId?: number | null;

  @IsOptional()
  @IsString()
  statusOverride?: string;

  @IsDateString()
  transferDatetime!: string;

  @IsIn(VALID_CONDITIONS)
  condition!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  authorizedBy!: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  remarks?: string;
}
