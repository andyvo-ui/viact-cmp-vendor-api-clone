import {
  IsString,
  IsNotEmpty,
  IsInt,
  Min,
  Max,
  IsOptional,
  ValidateIf,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * DTO for updating alert handling status
 * CIC 18.5HW-GD-005 Push alert handling status
 */
export class UpdateAlertHandlingStatusDto {
  @ApiProperty({
    description: 'Unique Alert ID',
    example: '40384093843',
  })
  @IsString()
  @IsNotEmpty()
  alertId: string;

  @ApiProperty({
    description: 'Push Time (ISO 8601)',
    example: '2025-01-01T19:00:02+08:00',
  })
  @IsString()
  @IsNotEmpty()
  pushTime: string;

  @ApiProperty({
    description: 'Alert Status: 0-Unprocessed, 1-Processing, 2-Processed',
    example: 2,
    enum: [0, 1, 2],
  })
  @IsInt()
  @Min(0)
  @Max(2)
  alertStatus: number;

  @ApiProperty({
    description: 'Handle Time (ISO 8601) - Required when alertStatus is 2 (Processed)',
    example: '2025-01-01T19:00:02+08:00',
    required: false,
  })
  @ValidateIf((o) => o.alertStatus === 2)
  @IsString()
  @IsNotEmpty()
  handleTime?: string;
}

