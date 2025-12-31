import {
  IsString,
  IsOptional,
  IsNumber,
  IsNotEmpty,
  ValidateNested,
  ValidateIf,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { TowerCraneMeasurementDto } from './tower-crane-measurement.dto';
import { TowerCraneMeasurementMetadataDto } from './tower-crane-measurement-metadata.dto';

/**
 * DTO for pushing tower crane measurement data
 * 15.2HW-TC-002 Push measurements data
 * Note: Either siteId or cicSiteId must be provided (validated at service level)
 */
export class PushTowerCraneMeasurementDto {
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
    example: 'TC-SN-001',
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
    description: 'Measurement data object',
    type: TowerCraneMeasurementDto,
    example: {
      type: 'location',
      dataType: 'String',
      value: '22.3456, 114.1234',
      unit: 'degree',
    },
  })
  @ValidateNested()
  @Type(() => TowerCraneMeasurementDto)
  @IsNotEmpty()
  measurement: TowerCraneMeasurementDto;

  @ApiProperty({
    description: 'Optional data',
    type: TowerCraneMeasurementMetadataDto,
    required: false,
    example: {
      coordinateSystem: 'WGS-84',
      zoneId: '4390490323',
    },
  })
  @ValidateNested()
  @Type(() => TowerCraneMeasurementMetadataDto)
  @IsOptional()
  metadata?: TowerCraneMeasurementMetadataDto;
}

