import { IsString, IsNotEmpty, IsIn, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { ConfinedSpaceMeasurementType } from '../enums/measurement-type.enum';

/**
 * DTO for a single measurement item
 * CIC 18.2HW-GD-002 Push measurements data
 */
export class MeasurementDto {
  @ApiProperty({
    description: 'Measurement Type',
    example: ConfinedSpaceMeasurementType.TEMPERATURE,
    enum: ConfinedSpaceMeasurementType,
    enumName: 'ConfinedSpaceMeasurementType',
  })
  @IsEnum(ConfinedSpaceMeasurementType)
  type: ConfinedSpaceMeasurementType;

  @ApiProperty({
    description: 'Data Type: String, Number, Integer',
    example: 'Number',
    enum: ['String', 'Number', 'Integer'],
  })
  @IsString()
  @IsNotEmpty()
  @IsIn(['String', 'Number', 'Integer', 'string', 'number', 'integer'])
  dataType: string;

  @ApiProperty({
    description: 'Measurement Value (transmitted as string, converted by dataType)',
    example: '25.5',
  })
  @IsString()
  @IsNotEmpty()
  value: string;

  @ApiProperty({
    description: 'Unit of measurement',
    example: '°C',
    required: false,
  })
  @IsString()
  unit: string;
}

