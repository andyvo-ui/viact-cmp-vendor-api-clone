import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UnifiedAlertMessageDto } from './unified-alert-message.dto';
import { UnifiedAlertDeviceDto } from './unified-alert-device.dto';
import { AlertMetadataDto } from 'src/common/dto/alert-metadata.dto';

/**
 * Response DTO for a single Unified alert (category4S: "others")
 */
export class UnifiedAlertResponseDto {
  @ApiProperty({
    description: 'Alert ID',
    example: 1,
  })
  id: number;

  @ApiProperty({
    description: 'Site ID',
    example: '1693279120646',
  })
  siteId: string;

  @ApiPropertyOptional({
    description: 'CIC Site ID',
    example: 438493849,
  })
  cicSiteId?: number;

  @ApiProperty({
    description: 'Device Serial Number',
    example: 'SN-8655078237',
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
    description: 'Alert Type',
    example: 'type1',
  })
  alertType: string;

  @ApiPropertyOptional({
    description: 'Alert number',
    example: 1,
  })
  alertNum?: number;

  @ApiProperty({
    description: 'Alert Level (0-Notification, 1-Major, 2-Critical)',
    example: 0,
  })
  alertLevel: number;

  @ApiProperty({
    description: 'Alert message with multilingual support',
    type: UnifiedAlertMessageDto,
  })
  alertMessage: UnifiedAlertMessageDto;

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
    example: '2025-01-10T15:45:00+08:00',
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

  @ApiPropertyOptional({
    description: 'Related Unified device basic information',
    type: UnifiedAlertDeviceDto,
  })
  device?: UnifiedAlertDeviceDto;
}
