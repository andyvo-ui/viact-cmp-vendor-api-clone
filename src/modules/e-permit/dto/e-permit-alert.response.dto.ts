import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AlertMetadataDto } from 'src/modules/smart-monitoring/dto/alert-metadata.dto';

/**
 * Alert message structure with multilingual support
 */
export class AlertMessageDto {
  @ApiProperty({
    description: 'English (Hong Kong) message',
    example: 'Permit expiring in 2 hours',
  })
  'en-HK': string;

  @ApiProperty({
    description: 'Traditional Chinese (Hong Kong) message',
    example: '許可證將於2小時後到期',
  })
  'zh-HK': string;

  @ApiProperty({
    description: 'Simplified Chinese message',
    example: '许可证将于2小时后到期',
  })
  'zh-CN': string;
}

/**
 * Response DTO for a single E-Permit alert
 */
export class EPermitAlertResponseDto {
  @ApiProperty({
    description: 'Alert ID',
    example: 1,
  })
  id: number;

  @ApiProperty({
    description: 'Site ID',
    example: 'XPC-CMP',
  })
  siteId: string;

  @ApiPropertyOptional({
    description: 'CIC Site ID',
    example: 1000000001,
  })
  cicSiteId?: number;

  @ApiProperty({
    description: 'E-Permit ID',
    example: '8403438443',
  })
  epermitId: string;

  @ApiProperty({
    description: 'Push Time (ISO 8601)',
    example: '2024-12-15T10:30:00Z',
  })
  pushTime: Date;

  @ApiProperty({
    description: 'Unique Alert ID',
    example: '434803328403',
  })
  alertId: string;

  @ApiProperty({
    description:
      'Alert Type: 1-Permit Expired, 2-Permit Expiring Soon, 3-Permit Not Approved, 4-Permit Cancelled, 5-Safety Violation, 6-Invalid Permit Access, 7-Others',
    example: '2',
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
      'en-HK': 'Permit expiring in 2 hours',
      'zh-HK': '許可證將於2小時後到期',
      'zh-CN': '许可证将于2小时后到期',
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
        StaffID: '5743763',
        name: 'Mike',
        phone: '65460369',
      },
      triggerPersonnel: 'Operator A',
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
}

/**
 * Pagination data structure for E-Permit alerts list
 */
export class EPermitAlertsListDataDto {
  @ApiProperty({
    description: 'List of E-Permit alerts',
    type: [EPermitAlertResponseDto],
  })
  data: EPermitAlertResponseDto[];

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
 * Full response DTO for E-Permit alerts list endpoint
 */
export class EPermitAlertsListResponseDto {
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
    type: EPermitAlertsListDataDto,
  })
  data: EPermitAlertsListDataDto;
}

/**
 * Response DTO for E-Permit alert types list
 */
export class EPermitAlertTypesResponseDto {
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
    description: 'Array of distinct alert types found in E-Permit alerts for the user\'s site',
    type: [String],
    example: ['1', '2', '3', '4', '5'],
  })
  data: string[];
}
