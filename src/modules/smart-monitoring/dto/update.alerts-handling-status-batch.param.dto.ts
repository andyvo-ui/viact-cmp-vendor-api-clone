import { IsArray, ArrayMinSize, ValidateNested, IsNotEmpty } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { UpdateAlertHandlingStatusDto } from 'src/common/dto/update.alert-handling-status.param.dto';

/**
 * DTO for updating alert handling status in batch
 */
export class UpdateAlertsHandlingStatusBatchDto {
  @ApiProperty({
    description: 'Array of alert handling status update objects',
    type: [UpdateAlertHandlingStatusDto],
    example: [
      {
        alertId: '40384093843',
        alertStatus: 2,
        pushTime: '2025-01-01T19:00:02+08:00',
        handleTime: '2025-01-01T19:00:02+08:00',
      },
      {
        alertId: '40384093844',
        alertStatus: 2,
        pushTime: '2025-01-01T19:00:02+08:00',
        handleTime: '2025-01-01T19:00:02+08:00',
      },
    ],
  })
  @IsArray()
  @ArrayMinSize(1, { message: 'At least one alert handling status update is required' })
  @ValidateNested({ each: true })
  @Type(() => UpdateAlertHandlingStatusDto)
  @IsNotEmpty()
  alerts: UpdateAlertHandlingStatusDto[];
}



