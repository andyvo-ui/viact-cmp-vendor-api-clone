import { IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { PushAlertDto } from './push.alert.param.dto';

/**
 * DTO for batch pushing alert records
 * CIC 18.3HW-GD-003 Push alerts data
 * The request body is an array of alert objects
 */
export class PushAlertsBatchDto extends Array<PushAlertDto> {
  @ApiProperty({
    description: 'Array of alert data to insert',
    type: [PushAlertDto],
    isArray: true,
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PushAlertDto)
  alerts?: PushAlertDto[];
}

