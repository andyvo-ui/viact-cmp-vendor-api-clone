import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  ValidateNested,
  ValidateIf,
  IsIn,
  IsArray,
  ArrayMinSize,
  IsObject,
  IsISO8601,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CATEGORY_4S_VALUES } from 'src/common/constants/category4s.constant';
import { MeasurementItemDto } from './measurement-item.dto';

/**
 * Unified DTO for pushing measurement data from SP vendor
 * API 6.1.1 Measurement-001 Push 4S IoT device's measurement continuously
 */
export class PushMeasurementDto {
  @ApiProperty({
    description: 'Category 4S Type Code',
    example: 'smart-monitoring-device',
    enum: CATEGORY_4S_VALUES,
  })
  @IsString()
  @IsNotEmpty()
  @IsIn(CATEGORY_4S_VALUES, {
    message: `category4S must be one of: ${CATEGORY_4S_VALUES.join(', ')}`,
  })
  category4S: string;

  @ApiProperty({
    description: 'Site ID',
    example: '1693279120646',
  })
  @IsString()
  @IsNotEmpty()
  @ValidateIf((o) => !o.cicSiteId)
  siteId?: string;

  @ApiPropertyOptional({
    description: 'CIC Site ID',
    example: 438493849,
  })
  @IsNumber()
  @IsOptional()
  @ValidateIf((o) => !o.siteId)
  cicSiteId?: number;

  @ApiProperty({
    description: 'Device Serial Number',
    example: 'ac0003a0550',
  })
  @IsString()
  @IsNotEmpty()
  deviceSn: string;

  @ApiProperty({
    description: 'Push timestamp (ISO 8601)',
    example: '2025-01-06T10:30:00+08:00',
  })
  @IsString()
  @IsNotEmpty()
  @IsISO8601({}, { message: 'pushAt must be a valid ISO 8601 date string' })
  pushAt: string;

  @ApiProperty({
    description: 'Array of measurement items',
    type: [MeasurementItemDto],
    example: [
      {
        metricType: 'heartRate',
        dataType: 'number',
        value: 120,
        unit: '/min',
        observedAt: '2025-01-06T10:30:00+08:00',
      },
      {
        metricType: 'bodyTemperature',
        dataType: 'number',
        value: 37.2,
        unit: 'Cel',
        observedAt: '2025-01-06T10:30:00+08:00',
      },
    ],
  })
  @IsArray()
  @ArrayMinSize(1, { message: 'At least one measurement is required' })
  @ValidateNested({ each: true })
  @Type(() => MeasurementItemDto)
  measurements: MeasurementItemDto[];


  @ApiProperty({
    description: 'Additional properties',
    type: [MeasurementItemDto],
    example: [
      {
        metricType: 'heartRate',
        dataType: 'number',
        value: 120,
        unit: '/min',
        observedAt: '2025-01-06T10:30:00+08:00',
      },
      {
        metricType: 'bodyTemperature',
        dataType: 'number',
        value: 37.2,
        unit: 'Cel',
        observedAt: '2025-01-06T10:30:00+08:00',
      },
    ],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MeasurementItemDto)
  @IsOptional()
  additionalMeasurements?: MeasurementItemDto[];

  @ApiPropertyOptional({
    description: 'Additional properties',
    type: Object,
    example: {
      coordinateSystem: 'WGS-84',
    },
  })
  @IsObject()
  @IsOptional()
  additionalProperties?: Record<string, any>;
}

