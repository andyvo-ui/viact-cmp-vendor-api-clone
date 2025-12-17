import { IsArray, ArrayMinSize, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { PushMeasurementDto } from './push.measurement.param.dto';

/**
 * DTO for pushing measurement data in batch
 * CIC 14.2HW-SW-002 Push measurements data
 */
export class PushMeasurementsBatchDto {
  @ApiProperty({
    description: 'Array of measurement objects',
    type: [PushMeasurementDto],
    minItems: 1,
  })
  @IsArray()
  @ArrayMinSize(1, { message: 'At least one measurement is required' })
  @ValidateNested({ each: true })
  @Type(() => PushMeasurementDto)
  measurements: PushMeasurementDto[];
}

