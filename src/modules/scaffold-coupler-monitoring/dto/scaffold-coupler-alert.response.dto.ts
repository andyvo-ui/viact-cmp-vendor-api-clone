import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AlertMetadataDto } from 'src/modules/smart-monitoring/dto/alert-metadata.dto';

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

export class ScaffoldCouplerAlertDeviceDto {
  @ApiProperty({
    description: 'Scaffold Coupler device ID',
    example: 1,
  })
  id: number;

  @ApiProperty({
    description: 'Scaffold Coupler device name',
    example: 'Device 1',
  })
  deviceName: string;
}

/**
 * Response DTO for a single Scaffold Coupler alert
 */
export class ScaffoldCouplerAlertResponseDto {
  @ApiProperty({
    description: 'Alert ID (numeric)',
    example: 1,
  })
  alertId: number;

  @ApiProperty({
    description: 'Alert ID (database primary key)',
    example: 1,
  })
  id: number;

  @ApiPropertyOptional({
    description: 'Site ID',
    example: 'SITE-001',
  })
  siteId?: string;

  @ApiProperty({
    description: 'CIC Site ID',
    example: 1234567890,
  })
  cicSiteId: number;

  @ApiProperty({
    description: 'Device Serial Number',
    example: 'SCF-DEV-0001',
  })
  deviceSn: string;

  @ApiProperty({
    description: 'Push Time (ISO 8601)',
    example: '2024-12-15T10:30:00Z',
  })
  pushTime: Date;

  @ApiProperty({
    description: 'Unique Alert ID (string)',
    example: 'ALERT-20241204-001',
  })
  alertIdString: string;

  @ApiProperty({
    description: 'Alert Type',
    example: '1',
  })
  alertType: string;

  @ApiProperty({
    description: 'Alert Level (0-Notification, 1-Major, 2-Critical)',
    example: 1,
    enum: [0, 1, 2],
  })
  alertLevel: number;

  @ApiProperty({
    description: 'Alert message with multilingual support (en-HK, zh-HK, zh-CN)',
    type: AlertMessageDto,
    example: {
      'en-HK': 'Low battery detected',
      'zh-HK': '偵測到電量不足',
      'zh-CN': '检测到电量不足',
    },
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
    enum: [0, 1, 2],
  })
  alertStatus: number;

  @ApiPropertyOptional({
    description: 'Optional metadata about the alert (notifyRecipient, triggerPersonnel, imageUrl)',
    type: AlertMetadataDto,
    example: {
      notifyRecipient: {
        name: 'John Doe',
        phone: '+85212345678',
      },
      triggerPersonnel: {
        id: 'W1001',
        name: 'Iris',
      },
      imageUrl: 'https://example.com/alert-image.jpg',
    },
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
    description: 'Related Scaffold Coupler device basic information',
    type: ScaffoldCouplerAlertDeviceDto,
  })
  device?: ScaffoldCouplerAlertDeviceDto;
}

/**
 * Pagination data structure for Scaffold Coupler alerts list
 */
export class ScaffoldCouplerAlertsListDataDto {
  @ApiProperty({
    description: 'List of Scaffold Coupler alerts',
    type: [ScaffoldCouplerAlertResponseDto],
  })
  data: ScaffoldCouplerAlertResponseDto[];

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
 * Full response DTO for Scaffold Coupler alerts list endpoint
 */
export class ScaffoldCouplerAlertsListResponseDto {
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
    type: ScaffoldCouplerAlertsListDataDto,
  })
  data: ScaffoldCouplerAlertsListDataDto;
}

/**
 * Response DTO for Scaffold Coupler alert types list
 */
export class ScaffoldCouplerAlertTypesResponseDto {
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
    description: 'Array of distinct alert types found in Scaffold Coupler alerts for the user\'s site',
    type: [String],
    example: ['1', '2', '3', '4', '5'],
  })
  data: string[];
}
