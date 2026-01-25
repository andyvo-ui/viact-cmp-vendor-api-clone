import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UnifiedDeviceMetadataDto } from './unified-device-metadata.dto';

/**
 * Response DTO for a single Unified device (category4S: "others")
 */
export class UnifiedDeviceResponseDto {
  @ApiProperty({
    description: 'Device ID',
    example: 1,
    type: Number,
  })
  id: number;

  @ApiProperty({
    description: 'Site ID',
    example: '1693279120646',
    type: String,
  })
  siteId: string;

  @ApiPropertyOptional({
    description: 'CIC Site ID',
    example: 438493849,
    type: Number,
  })
  cicSiteId?: number;

  @ApiProperty({
    description: 'Device Serial Number',
    example: 'SN-8655078237',
    type: String,
  })
  deviceSn: string;

  @ApiProperty({
    description: 'Device Name',
    example: 'watch 001',
    type: String,
  })
  deviceName: string;

  @ApiProperty({
    description: 'Push Time (ISO 8601)',
    example: '2025-01-06T14:40:16+08:00',
    type: Date,
  })
  pushTime: Date;

  @ApiPropertyOptional({
    description: 'Optional metadata about the device',
    type: UnifiedDeviceMetadataDto,
  })
  metadata?: UnifiedDeviceMetadataDto;

  @ApiProperty({
    description: 'Created timestamp',
    example: '2025-01-06T14:40:16+08:00',
    type: Date,
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Updated timestamp',
    example: '2025-01-06T14:40:16+08:00',
    type: Date,
  })
  updatedAt: Date;
}
