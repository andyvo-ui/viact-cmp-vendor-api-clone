import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AlertMetadataDto } from './alert-metadata.dto';
import { AlertMessageDto } from 'src/common/dto/alert-message.dto';

export class ConfinedSpaceAlertDeviceDto {
  @ApiProperty({
    description: 'Confined Space device ID',
    example: 1,
  })
  id: number;

  @ApiProperty({
    description: 'Confined Space device name',
    example: 'Device 1',
  })
  deviceName: string;
}

/**
 * Response DTO for a single Confined Space alert
 */
export class ConfinedSpaceAlertResponseDto {
  @ApiProperty({
    description: 'Alert ID',
    example: 1,
  })
  id: number;

  @ApiProperty({
    description: 'Site ID',
    example: 'SITE-001',
  })
  siteId: string;

  @ApiPropertyOptional({
    description: 'CIC Site ID',
    example: 1234567890,
  })
  cicSiteId?: number;

  @ApiProperty({
    description: 'Device Serial Number',
    example: 'CS-DEV-0001',
  })
  deviceSn: string;

  @ApiProperty({
    description: 'Push Time (ISO 8601)',
    example: '2024-12-15T10:30:00Z',
  })
  pushTime: Date;

  @ApiProperty({
    description: 'Unique Alert ID',
    example: 'ALERT-20241204-001',
  })
  alertId: string;

  @ApiProperty({
    description: 'Alert Type',
    example: '1',
  })
  alertType: string;

  @ApiProperty({
    description: 'Alert Number (measured value)',
    example: 25.5,
  })
  alertNum: number;

  @ApiProperty({
    description: 'Alert Level (0-Notification, 1-Major, 2-Critical)',
    example: 1,
  })
  alertLevel: number;

  @ApiProperty({
    description: 'Alert message with multilingual support',
    type: AlertMessageDto,
  })
  alertMessage: AlertMessageDto;

  @ApiProperty({
    description: 'Alert Time (ISO 8601)',
    example: '2024-12-15T10:30:00Z',
  })
  alertTime: Date;

  @ApiProperty({
    description: 'Handle status (0-Unprocessed, 1-Processing, 2-Processed)',
    example: 0,
  })
  alertStatus: number;

  @ApiPropertyOptional({
    description: 'Alert Threshold - Upper Limit',
    example: 30.0,
  })
  thresholdMax?: number;

  @ApiPropertyOptional({
    description: 'Alert Threshold - Lower Limit',
    example: 20.0,
  })
  thresholdMin?: number;

  @ApiPropertyOptional({
    description: 'Optional metadata about the alert',
    type: AlertMetadataDto,
  })
  metadata?: AlertMetadataDto;

  @ApiPropertyOptional({
    description: 'Video URL (mp4/avi/wmv/rmvb)',
    example: 'https://example.com/video.mp4',
  })
  videoUrl?: string;

  @ApiPropertyOptional({
    description: 'Video Upload Time (ISO 8601)',
    example: '2024-12-15T10:35:00Z',
  })
  videoUploadedAt?: Date;

  @ApiPropertyOptional({
    description: 'Handle Time (ISO 8601), Required when the status is processed',
    example: '2024-12-15T10:40:00Z',
  })
  handleTime?: Date;

  @ApiProperty({
    description: 'Created timestamp',
    example: '2024-12-15T10:30:00Z',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Updated timestamp',
    example: '2024-12-15T10:30:00Z',
  })
  updatedAt: Date;

  @ApiPropertyOptional({
    description: 'Related Confined Space device basic information',
    type: ConfinedSpaceAlertDeviceDto,
  })
  device?: ConfinedSpaceAlertDeviceDto;
}

/**
 * Pagination data structure for Confined Space alerts list
 */
export class ConfinedSpaceAlertsListDataDto {
  @ApiProperty({
    description: 'List of Confined Space alerts',
    type: [ConfinedSpaceAlertResponseDto],
  })
  data: ConfinedSpaceAlertResponseDto[];

  @ApiProperty({
    description: 'Total number of alerts',
    example: 100,
  })
  total: number;

  @ApiProperty({
    description: 'Current page number',
    example: 1,
  })
  page: number;

  @ApiProperty({
    description: 'Number of items per page',
    example: 20,
  })
  pageSize: number;

  @ApiProperty({
    description: 'Total number of pages',
    example: 5,
  })
  totalPages: number;
}

/**
 * Full response DTO for Confined Space alerts list endpoint
 */
export class ConfinedSpaceAlertsListResponseDto {
  @ApiProperty({
    description: 'Response code',
    example: 10000,
  })
  code: number;

  @ApiProperty({
    description: 'Response message',
    example: 'success',
  })
  msg: string;

  @ApiProperty({
    description: 'Response data containing paginated alerts list',
    type: ConfinedSpaceAlertsListDataDto,
  })
  data: ConfinedSpaceAlertsListDataDto;
}
