import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AlertMetadataDto } from './alert-metadata.dto';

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

export class SmartMonitoringAlertDeviceDto {
  @ApiProperty({
    description: 'Smart Monitoring device ID',
    example: 1,
  })
  id: number;

  @ApiProperty({
    description: 'Smart Monitoring device name',
    example: 'Device 1',
  })
  deviceName: string;
}

/**
 * Response DTO for a single Smart Monitoring alert
 */
export class SmartMonitoringAlertResponseDto {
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
    example: 'SM-DEV-0001',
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
    example: 'heartRate',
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
    type: AlertMetadataDto,
  })
  metadata?: AlertMetadataDto;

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
    description: 'Related Smart Monitoring device basic information',
    type: SmartMonitoringAlertDeviceDto,
  })
  device?: SmartMonitoringAlertDeviceDto;
}

/**
 * Pagination data structure for Smart Monitoring alerts list
 */
export class SmartMonitoringAlertsListDataDto {
  @ApiProperty({
    description: 'List of Smart Monitoring alerts',
    type: [SmartMonitoringAlertResponseDto],
  })
  data: SmartMonitoringAlertResponseDto[];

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
 * Full response DTO for Smart Monitoring alerts list endpoint
 */
export class SmartMonitoringAlertsListResponseDto {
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
    type: SmartMonitoringAlertsListDataDto,
  })
  data: SmartMonitoringAlertsListDataDto;
}
