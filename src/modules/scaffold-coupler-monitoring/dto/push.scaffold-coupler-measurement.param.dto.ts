import { IsString, IsNumber, IsNotEmpty, IsOptional, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { ScaffoldCouplerMeasurementDto } from './scaffold-coupler-measurement.dto';

/**
 * DTO for pushing a single Scaffold Coupler measurement record
 * CIC 23.2HW-SCF-002 Push measurements data
 */
export class PushScaffoldCouplerMeasurementDto {
  @ApiProperty({
    description: 'Site ID - either siteId or cicSiteId is required',
    example: '1693279120646',
    required: false,
  })
  @IsString()
  @IsOptional()
  siteId?: string;

  @ApiProperty({
    description: 'CIC Site ID - either siteId or cicSiteId is required',
    example: 438493849,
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
    type: ScaffoldCouplerMeasurementDto,
  })
  @ValidateNested()
  @Type(() => ScaffoldCouplerMeasurementDto)
  @IsNotEmpty()
  measurement: ScaffoldCouplerMeasurementDto;
}


