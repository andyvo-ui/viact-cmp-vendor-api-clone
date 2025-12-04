import { IsString, IsNotEmpty, IsEnum, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * Measurement type enum
 */
export enum MeasurementType {
  HEART_RATE = 'heartRate',
  TEMPERATURE = 'temperature',
  SYSTOLIC = 'systolic',
  DIASTOLIC = 'diastolic',
  BATTERY = 'battery',
  SIGNAL_STRENGTH = 'signalStrength',
  LOCATION = 'location',
  ONLINE_STATUS = 'onlineStatus',
}

/**
 * Data type enum (normalized to capitalized format)
 */
export enum DataType {
  STRING = 'String',
  NUMBER = 'Number',
  INTEGER = 'Integer',
}

/**
 * DTO for measurement data
 */
export class MeasurementDto {
  @ApiProperty({
    description: 'Measurement type',
    enum: MeasurementType,
    example: MeasurementType.HEART_RATE,
  })
  @IsEnum(MeasurementType)
  @IsNotEmpty()
  type: MeasurementType;

  @ApiProperty({
    description: 'The format to which the data needs to be converted (String, Number, Integer - case insensitive)',
    example: 'number',
    enum: ['String', 'string', 'Number', 'number', 'Integer', 'integer'],
  })
  @IsString()
  @Matches(/^(String|string|Number|number|Integer|integer)$/i, {
    message: 'dataType must be one of: String, Number, Integer (case insensitive)',
  })
  @IsNotEmpty()
  dataType: string;

  @ApiProperty({
    description: 'Measurement value. The data is transmitted in string form and then converted by dataType',
    example: '72.5',
  })
  @IsString()
  @IsNotEmpty()
  value: string;

  @ApiProperty({
    description: 'The unit of value (can be empty string)',
    example: 'bpm',
  })
  @IsString()
  unit: string;
}

