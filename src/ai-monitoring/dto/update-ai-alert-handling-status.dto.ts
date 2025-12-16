import { IsString, IsInt, IsNotEmpty, Min, Max, ValidateIf, IsEnum, IsDateString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { AlertStatus } from '../../common/enums/alert-status.enum';

/**
 * DTO for updating a single AI alert's handling status
 * API 17.6HW-AC-006 Push alert handling status
 */
export class UpdateAiAlertHandlingStatusDto {
  @ApiProperty({
    description: 'The unique number of the alert',
    example: '40384093843',
  })
  @IsString()
  @IsNotEmpty()
  alertId: string;

  @ApiProperty({
    description: 'Handle status (0-Unprocessed, 1-Processing, 2-Processed)',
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
  @IsDateString()
  @IsNotEmpty()
  pushTime: string;

  @ApiProperty({
    description: 'Handle Time (ISO 8601), Required when the status is processed (2)',
    example: '2025-01-01T19:00:02+08:00',
    required: false,
  })
  @ValidateIf((o) => o.alertStatus === AlertStatus.PROCESSED)
  @IsString()
  @IsNotEmpty({ message: 'handleTime is required when alertStatus is 2 (Processed)' })
  handleTime?: string;
}
