import { IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { PushMeasurementDto } from './push.measurement.param.dto';

/**
 * DTO for batch pushing measurement records
 * CIC 18.2HW-GD-002 Push measurements data
 * The request body is an array of measurement objects
 */
export class PushMeasurementsBatchDto extends Array<PushMeasurementDto> {
  @ApiProperty({
    description: 'Array of measurement data to insert',
    type: [PushMeasurementDto],
    isArray: true,
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PushMeasurementDto)
  measurements?: PushMeasurementDto[];
}

