import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsBoolean,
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
  @ApiProperty({ description: 'Site ID', example: 'SITE-001' })
  @IsString()
  @IsNotEmpty()
  @ValidateIf((o) => !o.cicSiteId)
  siteId?: string;

  @ApiPropertyOptional({ description: 'CIC Site ID', example: 1234567890 })
  @IsNumber()
  @IsOptional()
  @ValidateIf((o) => !o.siteId)
  cicSiteId?: number;

  @ApiProperty({ description: 'Device SN', example: 'AIMON-SN-0001' })
  @IsString()
  @IsNotEmpty()
  deviceSn: string;

  @ApiProperty({ description: 'Device Name', example: 'AI Monitoring Camera 01' })
  @IsString()
  @IsNotEmpty()
  deviceName: string;

  @ApiProperty({ description: 'Machine ID', example: 'MACHINE-001' })
  @IsString()
  @IsNotEmpty()
  machineId: string;

  @ApiPropertyOptional({ description: 'Machine Type', example: '1' })
  @IsString()
  @IsOptional()
  machineType?: string;

  @ApiProperty({ description: 'Push Time (ISO 8601)', example: '2024-12-15T10:30:00Z' })
  @IsString()
  @IsNotEmpty()
  pushTime: string;

  @ApiPropertyOptional({ description: 'Optional metadata', type: AiMonitoringDeviceMetadataDto })
  @ValidateNested()
  @Type(() => AiMonitoringDeviceMetadataDto)
  @IsOptional()
  metadata?: AiMonitoringDeviceMetadataDto;

  // --- Monitor-compatible fields ---

  @ApiPropertyOptional({ description: 'Snapshot image URL' })
  @IsString()
  @IsOptional()
  snapshot?: string;

  @ApiPropertyOptional({ description: 'Snapshot created at (ISO 8601)' })
  @IsString()
  @IsOptional()
  snapshotCreatedAt?: string;

  @ApiPropertyOptional({ description: 'Camera type', example: 'camera' })
  @IsString()
  @IsOptional()
  type?: string;

  @ApiPropertyOptional({ description: 'Color label', example: 'blue' })
  @IsString()
  @IsOptional()
  color?: string;

  @ApiPropertyOptional({ description: 'Device status', example: 'online' })
  @IsString()
  @IsOptional()
  status?: string;

  @ApiPropertyOptional({ description: 'Engine IDs (JSON array string)', example: '["eng-001"]' })
  @IsString()
  @IsOptional()
  engines?: string;

  @ApiPropertyOptional({ description: 'Engines requiring approval (JSON array string)' })
  @IsString()
  @IsOptional()
  enginesRequireApproval?: string;

  @ApiPropertyOptional({ description: 'Detection zones (JSON array string)' })
  @IsString()
  @IsOptional()
  zone?: string;

  @ApiPropertyOptional({ description: 'Pending engines (JSON array string)' })
  @IsString()
  @IsOptional()
  pendingEngines?: string;

  @ApiPropertyOptional({ description: 'Camera config (JSON object string)' })
  @IsString()
  @IsOptional()
  config?: string;

  @ApiPropertyOptional({ description: 'Sequence number format' })
  @IsString()
  @IsOptional()
  seqNoFormat?: string;

  @ApiPropertyOptional({ description: 'Description' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ description: 'Is thermal camera' })
  @IsBoolean()
  @IsOptional()
  isThermalCamera?: boolean;

  @ApiPropertyOptional({ description: 'Is video device' })
  @IsBoolean()
  @IsOptional()
  isVideo?: boolean;

  @ApiPropertyOptional({ description: 'Is drone video device' })
  @IsBoolean()
  @IsOptional()
  isDroneVideo?: boolean;

  @ApiPropertyOptional({ description: 'Camera identification' })
  @IsString()
  @IsOptional()
  cameraIdentification?: string;

  @ApiPropertyOptional({ description: 'Platform device ID' })
  @IsString()
  @IsOptional()
  platformDeviceId?: string;

  @ApiPropertyOptional({ description: 'Battery monitoring device SN' })
  @IsString()
  @IsOptional()
  batteryMonitoringDeviceSn?: string;

  @ApiPropertyOptional({ description: 'Battery percentage' })
  @IsNumber()
  @IsOptional()
  batteryPercentage?: number;

  @ApiPropertyOptional({ description: 'Battery threshold' })
  @IsNumber()
  @IsOptional()
  batteryThreshold?: number;
}
