import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  ValidateNested,
  ValidateIf,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AiMonitoringDeviceMetadataDto } from './ai-monitoring-device-metadata.dto';

/**
 * DTO for pushing a single AI Monitoring device data
 * 17.1HW-AC-001 Push devices data
 */
export class PushAiMonitoringDeviceDto {
  @ApiProperty({
    description: 'Site ID',
    example: 'SITE-001',
    required: true,
  })
  @IsString()
  @IsNotEmpty()
  @ValidateIf((o) => !o.cicSiteId)
  siteId?: string;

  @ApiPropertyOptional({
    description: 'CIC Site ID',
    example: 1234567890,
  })
  @IsNumber()
  @IsOptional()
  @ValidateIf((o) => !o.siteId)
  cicSiteId?: number;

  @ApiProperty({
    description: 'Device SN',
    example: 'AIMON-SN-0001',
  })
  @IsString()
  @IsNotEmpty()
  deviceSn: string;

  @ApiProperty({
    description: 'Device Name',
    example: 'AI Monitoring Camera 01',
  })
  @IsString()
  @IsNotEmpty()
  deviceName: string;

  @ApiProperty({
    description: 'Machine ID',
    example: 'MACHINE-001',
  })
  @IsString()
  @IsNotEmpty()
  machineId: string;

  @ApiPropertyOptional({
    description: 'Machine Type (refer to Machine Type Table)',
    example: '1',
    type: String,
  })
  @IsString()
  @IsOptional()
  machineType?: string;

  @ApiProperty({
    description: 'Push Time (ISO 8601)',
    example: '2024-12-15T10:30:00Z',
  })
  @IsString()
  @IsNotEmpty()
  pushTime: string;

  @ApiPropertyOptional({
    description: 'Optional metadata',
    type: AiMonitoringDeviceMetadataDto,
  })
  @ValidateNested()
  @Type(() => AiMonitoringDeviceMetadataDto)
  @IsOptional()
  metadata?: AiMonitoringDeviceMetadataDto;
}
