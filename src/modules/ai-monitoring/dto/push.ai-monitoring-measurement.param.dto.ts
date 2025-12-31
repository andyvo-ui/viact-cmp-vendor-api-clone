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
import { AiMonitoringMeasurementDto } from './ai-monitoring-measurement.dto';
import { AiMonitoringMeasurementMetadataDto } from './ai-monitoring-measurement-metadata.dto';

/**
 * DTO for pushing AI monitoring measurement data
 * 17.2HW-AC-002 Push measurements data
 * Note: Either siteId or cicSiteId must be provided (validated at service level)
 */
export class PushAiMonitoringMeasurementDto {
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
    example: 'AI-SN-001',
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
    type: AiMonitoringMeasurementDto,
    example: {
      type: 'location',
      dataType: 'String',
      value: '22.3456, 114.1234',
      unit: 'degree',
    },
  })
  @ValidateNested()
  @Type(() => AiMonitoringMeasurementDto)
  @IsNotEmpty()
  measurement: AiMonitoringMeasurementDto;

  @ApiProperty({
    description: 'Optional data',
    type: AiMonitoringMeasurementMetadataDto,
    required: false,
    example: {
      coordinateSystem: 'WGS-84',
      zoneId: '4390490323',
    },
  })
  @ValidateNested()
  @Type(() => AiMonitoringMeasurementMetadataDto)
  @IsOptional()
  metadata?: AiMonitoringMeasurementMetadataDto;
}



