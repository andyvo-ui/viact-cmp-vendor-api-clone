import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AiAlertMetadataDto } from '../../ai-monitoring/dto/ai-alert-metadata.dto';

/**
 * Alert message structure with multilingual support
 */
export class TowerCraneAlertMessageDto {
  @ApiProperty({
    description: 'English (Hong Kong) message',
    example: 'People detected in lifting range',
    type: String,
  })
  'en-HK': string;

  @ApiProperty({
    description: 'Traditional Chinese (Hong Kong) message',
    example: '起重範圍內偵測到人員',
    type: String,
  })
  'zh-HK': string;

  @ApiProperty({
    description: 'Simplified Chinese message',
    example: '起重范围内检测到人员',
    type: String,
  })
  'zh-CN': string;
}

/**
 * Tower Crane device information included in alert response
 */
export class TowerCraneAlertDeviceDto {
  @ApiProperty({
    description: 'Tower Crane device ID',
    example: 1,
    type: Number,
  })
  id: number;

  @ApiProperty({
    description: 'Tower Crane device name',
    example: 'Tower Crane 01',
    type: String,
  })
  deviceName: string;
}

/**
 * Response DTO for a single Tower Crane alert
 */
export class TowerCraneAlertResponseDto {
  @ApiProperty({
    description: 'Alert ID',
    example: 1,
    type: Number,
  })
  id: number;

  @ApiProperty({
    description: 'Site ID',
    example: 'SITE-001',
    type: String,
  })
  siteId: string;

  @ApiPropertyOptional({
    description: 'CIC Site ID',
    example: 1234567890,
    type: Number,
  })
  cicSiteId?: number;

  @ApiProperty({
    description: 'Device Serial Number',
    example: 'TC-DEV-0001',
    type: String,
  })
  deviceSn: string;

  @ApiProperty({
    description: 'Push Time (ISO 8601)',
    example: '2024-12-15T10:30:00Z',
    format: 'date-time',
  })
  pushTime: Date;

  @ApiProperty({
    description: 'Unique Alert ID',
    example: 'ALERT-20241204-001',
    type: String,
  })
  alertId: string;

  @ApiProperty({
    description: 'Alert Type',
    example: 'people-in-lifting-range',
    type: String,
  })
  alertType: string;

  @ApiPropertyOptional({
    description: 'Alert number',
    example: 1,
    type: Number,
  })
  alertNum?: number;

  @ApiProperty({
    description: 'Alert Level. Valid values: 0 (Notification), 1 (Major), 2 (Critical)',
    example: 1,
    enum: [0, 1, 2],
    type: Number,
  })
  alertLevel: number;

  @ApiProperty({
    description: 'Alert message with multilingual support (en-HK, zh-HK, zh-CN)',
    type: TowerCraneAlertMessageDto,
  })
  alertMessage: TowerCraneAlertMessageDto;

  @ApiProperty({
    description: 'Alert Time (ISO 8601)',
    example: '2024-12-15T10:30:00Z',
    format: 'date-time',
  })
  alertTime: Date;

  @ApiProperty({
    description: 'Handle status. Valid values: 0 (Unprocessed), 1 (Processing), 2 (Processed)',
    example: 0,
    enum: [0, 1, 2],
    type: Number,
  })
  alertStatus: number;

  @ApiPropertyOptional({
    description: 'Optional metadata about the alert (notifyRecipient, triggerPersonnel, imageUrl)',
    type: AiAlertMetadataDto,
  })
  metadata?: AiAlertMetadataDto;

  @ApiPropertyOptional({
    description: 'Video URL of alert (mp4/avi/wmv/rmvb)',
    example: 'https://example.com/video.mp4',
    type: String,
  })
  videoUrl?: string;

  @ApiPropertyOptional({
    description: 'Video upload time (ISO 8601)',
    example: '2024-12-15T10:35:00Z',
    format: 'date-time',
  })
  videoUploadedAt?: Date;

  @ApiPropertyOptional({
    description: 'Handle Time (ISO 8601). Required when the status is processed (alertStatus = 2)',
    example: '2024-12-15T10:40:00Z',
    format: 'date-time',
  })
  handleTime?: Date;

  @ApiProperty({
    description: 'Created timestamp',
    example: '2024-12-15T10:30:00Z',
    format: 'date-time',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Updated timestamp',
    example: '2024-12-15T10:30:00Z',
    format: 'date-time',
  })
  updatedAt: Date;

  @ApiPropertyOptional({
    description: 'Related Tower Crane device basic information (id, deviceName)',
    type: TowerCraneAlertDeviceDto,
  })
  device?: TowerCraneAlertDeviceDto;
}

/**
 * Pagination data structure for Tower Crane alerts list
 */
export class TowerCraneAlertsListDataDto {
  @ApiProperty({
    description: 'List of Tower Crane alerts',
    type: [TowerCraneAlertResponseDto],
  })
  data: TowerCraneAlertResponseDto[];

  @ApiProperty({
    description: 'Total number of alerts',
    example: 100,
    type: Number,
  })
  total: number;

  @ApiProperty({
    description: 'Current page number',
    example: 1,
    type: Number,
  })
  page: number;

  @ApiProperty({
    description: 'Number of items per page',
    example: 20,
    type: Number,
  })
  pageSize: number;

  @ApiProperty({
    description: 'Total number of pages',
    example: 5,
    type: Number,
  })
  totalPages: number;
}

/**
 * Full response DTO for Tower Crane alerts list endpoint
 */
export class TowerCraneAlertsListResponseDto {
  @ApiProperty({
    description: 'Response code',
    example: 10000,
    type: Number,
  })
  code: number;

  @ApiProperty({
    description: 'Response message',
    example: 'success',
    type: String,
  })
  msg: string;

  @ApiProperty({
    description: 'Response data containing paginated alerts list',
    type: TowerCraneAlertsListDataDto,
  })
  data: TowerCraneAlertsListDataDto;
}
