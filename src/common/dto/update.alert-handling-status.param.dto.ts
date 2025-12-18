import { IsString, IsInt, IsNotEmpty, ValidateIf, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { AlertStatus } from '../enums/alert-status.enum';

/**
 * Common DTO for updating alert handling status
 * Used across all monitoring modules (Smart Monitoring, AI Monitoring, Confined Space, Lock & Key, etc.)
 */
export class UpdateAlertHandlingStatusDto {
  @ApiProperty({
    description: 'The unique number of the alert',
    example: '40384093843',
  })
  @IsString()
  @IsNotEmpty()
  alertId: string;

  @ApiProperty({
    description: 'Alert Status: 0-Unprocessed, 1-Processing, 2-Processed',
    example: AlertStatus.PROCESSED,
    enum: AlertStatus,
    enumName: 'AlertStatus',
  })
  @IsEnum(AlertStatus)
  @IsInt()
  @IsNotEmpty()
  alertStatus: AlertStatus;

  @ApiProperty({
    description: 'Push Time (ISO 8601)',
    example: '2025-01-01T19:00:02+08:00',
  })
  @IsString()
  @IsNotEmpty()
  pushTime: string;

  @ApiProperty({
    description: 'Handle Time (ISO 8601) - Required when alertStatus is 2 (Processed)',
    example: '2025-01-01T19:00:02+08:00',
    required: false,
  })
  @ValidateIf((o) => o.alertStatus === AlertStatus.PROCESSED)
  @IsString()
  @IsNotEmpty({ message: 'handleTime is required when alertStatus is 2 (Processed)' })
  handleTime?: string;
}

