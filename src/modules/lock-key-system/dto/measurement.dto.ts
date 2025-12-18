import { IsString, IsNotEmpty, IsIn, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { LockKeyMeasurementType } from '../enums/measurement-type.enum';

/**
 * DTO for a single measurement item
 * CIC 19.2HW-ELK-002 Push measurements data
 */
export class MeasurementDto {
  @ApiProperty({
    description: 'Measurement Type',
    example: LockKeyMeasurementType.EVENT,
    enum: LockKeyMeasurementType,
    enumName: 'LockKeyMeasurementType',
  })
  @IsEnum(LockKeyMeasurementType)
  type: LockKeyMeasurementType;

  @ApiProperty({
    description: 'Data Type: String, Number, Integer',
    example: 'String',
    enum: ['String', 'Number', 'Integer'],
  })
  @IsString()
  @IsNotEmpty()
  @IsIn(['String', 'Number', 'Integer', 'string', 'number', 'integer'])
  dataType: string;

  @ApiProperty({
    description: 'Measurement Value (transmitted as string, converted by dataType). When type is event, value is open/close',
    example: 'open',
  })
  @IsString()
  @IsNotEmpty()
  value: string;

  @ApiProperty({
    description: 'Unit of measurement',
    example: '',
  })
  @IsString()
  unit: string;
}

