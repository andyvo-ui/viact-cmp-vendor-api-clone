import {
  IsString,
  IsOptional,
  IsNumber,
  IsNotEmpty,
  ValidateNested,
  ValidateIf,
  IsArray,
  ArrayMinSize,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { MeasurementDto } from './measurement.dto';
import { MeasurementMetadataDto } from './measurement-metadata.dto';

/**
 * DTO for pushing measurement data
 * CIC 14.2HW-SW-002 Push measurements data
 * Note: Either siteId or cicSiteId must be provided (validated at service level)
 */
export class PushMeasurementDto {
  @ApiProperty({
    description: 'Site ID, either cicSiteId or siteId is required',
    example: '1693279120646',
    required: false,
  })
  @IsString()
  @ValidateIf((o) => o.siteId !== undefined || !o.cicSiteId)
  @IsNotEmpty({ message: 'siteId must not be empty if provided' })
  siteId?: string;

  @ApiProperty({
    description: 'cicSiteId, either cicSiteId or siteId is required',
    example: 438493849,
    required: false,
  })
  @IsNumber()
  @ValidateIf((o) => o.cicSiteId !== undefined || !o.siteId)
  @IsNotEmpty({ message: 'cicSiteId must not be empty if provided' })
  cicSiteId?: number;

  @ApiProperty({
    description: 'Device SN',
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
    description: 'Array of measurement data',
    type: [MeasurementDto],
    example: [
      {
        type: 'heartRate',
        dataType: 'number',
        value: '150',
        unit: 'bpm',
      },
      {
        type: 'temperature',
        dataType: 'number',
        value: '36.8',
        unit: '℃',
      },
    ],
  })
  @IsArray()
  @ArrayMinSize(1, { message: 'At least one measurement is required' })
  @ValidateNested({ each: true })
  @Type(() => MeasurementDto)
  @IsNotEmpty()
  measurement: MeasurementDto[];

  @ApiProperty({
    description: 'Optional data',
    type: MeasurementMetadataDto,
    required: false,
    example: {
      zoneId: '4390490323',
    },
  })
  @ValidateNested()
  @Type(() => MeasurementMetadataDto)
  @IsOptional()
  metadata?: MeasurementMetadataDto;
}

