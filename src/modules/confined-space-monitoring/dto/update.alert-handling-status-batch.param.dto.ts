import { IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { UpdateAlertHandlingStatusDto } from 'src/common/dto/update.alert-handling-status.param.dto';

/**
 * DTO for batch updating alert handling status
 * CIC 18.5HW-GD-005 Push alert handling status
 * The request body is an array of alert status updates
 */
export class UpdateAlertHandlingStatusBatchDto extends Array<UpdateAlertHandlingStatusDto> {
  @ApiProperty({
    description: 'Array of alert handling status updates',
    type: [UpdateAlertHandlingStatusDto],
    isArray: true,
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateAlertHandlingStatusDto)
  statusUpdates?: UpdateAlertHandlingStatusDto[];
}

