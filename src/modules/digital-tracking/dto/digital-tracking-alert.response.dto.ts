import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AlertMessageDto } from 'src/common/dto/alert-message.dto';
import { AlertMetadataDto } from 'src/common/dto/alert-metadata.dto';

/**
 * Response DTO for a single Digital Tracking alert
 */
export class DigitalTrackingAlertResponseDto {
  @ApiProperty({
    description: 'Alert ID (database primary key)',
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
    description: 'Device Serial Number',
    example: '9125-0007',
  })
  deviceSn: string;

  @ApiProperty({
    description: 'Push Time (ISO 8601)',
    example: '2025-01-10T15:41:43+08:00',
  })
  pushTime: Date;

  @ApiProperty({
    description: 'Unique Alert ID',
    example: '434803328403',
  })
  alertId: string;

  @ApiProperty({
    description: 'Alert Type (Digital Tracking specific taxonomy)',
    example: '1',
  })
  alertType: string;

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
    example: '2025-01-10T15:41:43+08:00',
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
    example: '2025-01-10T16:00:00+08:00',
  })
  handleTime?: Date;

  @ApiProperty({
    description: 'Created timestamp',
    example: '2025-01-10T15:41:43+08:00',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Updated timestamp',
    example: '2025-01-10T15:41:43+08:00',
  })
  updatedAt: Date;
}

/**
 * Pagination data structure for Digital Tracking alerts list
 */
export class DigitalTrackingAlertsListDataDto {
  @ApiProperty({
    description: 'List of Digital Tracking alerts',
    type: [DigitalTrackingAlertResponseDto],
  })
  data: DigitalTrackingAlertResponseDto[];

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
 * Full response DTO for Digital Tracking alerts list endpoint
 */
export class DigitalTrackingAlertsListResponseDto {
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
    type: DigitalTrackingAlertsListDataDto,
  })
  data: DigitalTrackingAlertsListDataDto;
}

