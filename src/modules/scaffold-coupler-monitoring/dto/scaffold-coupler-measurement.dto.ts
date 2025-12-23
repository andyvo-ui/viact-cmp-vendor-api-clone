import { IsString, IsNotEmpty, IsIn } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * DTO for a single Scaffold Coupler measurement item
 * CIC 23.2HW-SCF-002 Push measurements data
 */
export class ScaffoldCouplerMeasurementDto {
  @ApiProperty({
    description: 'Measurement Type',
    example: 'onlineStatus',
  })
  @IsString()
  @IsNotEmpty()
  type: string;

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
    description: 'Measurement Value (transmitted as string, converted by dataType)',
    example: 'yes',
  })
  @IsString()
  @IsNotEmpty()
  value: string;

  @ApiProperty({
    description: 'Unit of measurement',
    example: '',
    required: false,
  })
  @IsString()
  unit: string;
}


