import {
  IsString,
  IsOptional,
  IsNumber,
  IsNotEmpty,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { MeasurementDto } from './measurement.dto';
import { MeasurementMetadataDto } from './measurement-metadata.dto';

/**
 * DTO for pushing a single measurement record
 * CIC 19.2HW-ELK-002 Push measurements data
 */
export class PushMeasurementDto {
  @ApiProperty({
    description: 'Site ID - either siteId or cicSiteId is required',
    example: 'XPC-CMP',
    required: false,
  })
  @IsString()
  @IsOptional()
  siteId?: string;

  @ApiProperty({
    description: 'CIC Site ID - either siteId or cicSiteId is required',
    example: 1000000001,
    required: false,
  })
  @IsNumber()
  @IsOptional()
  cicSiteId?: number;

  @ApiProperty({
    description: 'Device Serial Number',
    example: 'SN-8655078237',
  })
  @IsString()
  @IsNotEmpty()
  deviceSn: string;

  @ApiProperty({
    description: 'Push Time (ISO 8601)',
    example: '2025-01-06T14:40:16+08:00',
  })
  @IsString()
  @IsNotEmpty()
  pushTime: string;

  @ApiProperty({
    description: 'Observed Time (ISO 8601) - when the measurement was actually observed',
    example: '2025-01-06T14:40:16+08:00',
    required: false,
  })
  @IsString()
  @IsOptional()
  observedAt?: string;

  @ApiProperty({
    description: 'Measurement data',
    type: MeasurementDto,
  })
  @ValidateNested()
  @Type(() => MeasurementDto)
  @IsNotEmpty()
  measurement: MeasurementDto;

  @ApiProperty({
    description: 'Optional metadata (operatorName)',
    type: MeasurementMetadataDto,
    required: false,
  })
  @ValidateNested()
  @Type(() => MeasurementMetadataDto)
  @IsOptional()
  metadata?: MeasurementMetadataDto;
}

