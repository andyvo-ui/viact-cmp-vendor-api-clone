import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AiAlertMetadataDto } from './ai-alert-metadata.dto';

/**
 * Alert message structure with multilingual support
 */
export class AlertMessageDto {
  @ApiProperty({
    description: 'English (Hong Kong) message',
    example: 'Alert detected',
  })
  'en-HK': string;

  @ApiProperty({
    description: 'Traditional Chinese (Hong Kong) message',
    example: '偵測到警報',
  })
  'zh-HK': string;

  @ApiProperty({
    description: 'Simplified Chinese message',
    example: '检测到警报',
  })
  'zh-CN': string;
}

export class AiMonitoringAlertDeviceDto {
  @ApiProperty({
    description: 'AI Monitoring device ID',
    example: 1,
  })
  id: number;

  @ApiProperty({
    description: 'AI Monitoring device name',
    example: 'Camera 1',
  })
  deviceName: string;
}

/**
 * Response DTO for a single AI Monitoring alert
 */
export class AiMonitoringAlertResponseDto {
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
    example: 'AIMON-SN-0001',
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
    example: 'smoking-behaviour',
  })
  alertType: string;

  @ApiPropertyOptional({
    description: 'Alert number',
    example: 1,
  })
  alertNum?: number;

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
    description: 'Optional metadata about the alert',
    type: AiAlertMetadataDto,
  })
  metadata?: AiAlertMetadataDto;

  @ApiPropertyOptional({
    description: 'Video URL of alert (mp4/avi/wmv/rmvb)',
    example: 'https://example.com/video.mp4',
  })
  videoUrl?: string;

  @ApiPropertyOptional({
    description: 'Video upload time (ISO 8601)',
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
    description: 'Related AI Monitoring device basic information',
    type: AiMonitoringAlertDeviceDto,
  })
  device?: AiMonitoringAlertDeviceDto;
}

/**
 * Pagination data structure for AI Monitoring alerts list
 */
export class AiMonitoringAlertsListDataDto {
  @ApiProperty({
    description: 'List of AI Monitoring alerts',
    type: [AiMonitoringAlertResponseDto],
  })
  data: AiMonitoringAlertResponseDto[];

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
 * Full response DTO for AI Monitoring alerts list endpoint
 */
export class AiMonitoringAlertsListResponseDto {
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
    type: AiMonitoringAlertsListDataDto,
  })
  data: AiMonitoringAlertsListDataDto;
}

