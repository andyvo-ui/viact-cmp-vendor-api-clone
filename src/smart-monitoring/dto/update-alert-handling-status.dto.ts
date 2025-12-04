import {
  IsString,
  IsInt,
  IsNotEmpty,
  Min,
  Max,
  ValidateIf,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * DTO for updating a single alert's handling status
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
    description: 'Handle status',
    example: 2,
    enum: [0, 1, 2],
    enumName: 'AlertStatus',
  })
  @IsInt()
  @Min(0)
  @Max(2)
  @IsNotEmpty()
  alertStatus: number;

  @ApiProperty({
    description: 'Push Time (ISO 8601)',
    example: '2025-01-01T19:00:02+08:00',
  })
  @IsString()
  @IsNotEmpty()
  pushTime: string;

  @ApiProperty({
    description: 'Handle Time (ISO 8601), Required when the status is processed',
    example: '2025-01-01T19:00:02+08:00',
    required: false,
  })
  @ValidateIf((o) => o.alertStatus === 2)
  @IsString()
  @IsNotEmpty({ message: 'handleTime is required when alertStatus is 2 (Processed)' })
  handleTime?: string;
}


