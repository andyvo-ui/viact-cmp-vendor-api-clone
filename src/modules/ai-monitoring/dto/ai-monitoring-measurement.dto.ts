import { IsString, IsNotEmpty, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * DTO for AI monitoring measurement data object
 */
export class AiMonitoringMeasurementDto {
  @ApiProperty({
    description: 'Measurement type (e.g., location, onlineStatus, workingStatus)',
    example: 'location',
  })
  @IsString()
  @IsNotEmpty()
  type: string;

  @ApiProperty({
    description:
      'The format to which the data needs to be converted (String, Number, Integer - case insensitive)',
    example: 'String',
    enum: ['String', 'string', 'Number', 'number', 'Integer', 'integer'],
  })
  @IsString()
  @Matches(/^(String|string|Number|number|Integer|integer)$/i, {
    message: 'dataType must be one of: String, Number, Integer (case insensitive)',
  })
  @IsNotEmpty()
  dataType: string;

  @ApiProperty({
    description:
      'Measurement value. The data is transmitted in string form and then converted by dataType',
    example: '22.3456, 114.1234',
  })
  @IsString()
  @IsNotEmpty()
  value: string;

  @ApiProperty({
    description: 'The unit of value',
    example: 'degree',
  })
  @IsString()
  @IsNotEmpty()
  unit: string;
}
