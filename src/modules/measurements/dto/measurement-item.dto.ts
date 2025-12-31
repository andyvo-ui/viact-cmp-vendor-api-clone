import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * DTO for a single measurement item
 */
export class MeasurementItemDto {
  @ApiProperty({
    description: 'Metric type (e.g., heartRate, bodyTemperature, location)',
    example: 'heartRate',
  })
  @IsString()
  @IsNotEmpty()
  metricType: string;

  @ApiProperty({
    description: 'Data type of the value (number, string, integer)',
    example: 'number',
    enum: ['number', 'string', 'integer', 'Number', 'String', 'Integer'],
  })
  @IsString()
  @IsNotEmpty()
  dataType: string;

  @ApiProperty({
    description: 'Measurement value',
    example: 120,
  })
  @IsNotEmpty()
  value: any;

  @ApiProperty({
    description: 'Unit of measurement',
    example: '/min',
  })
  @IsString()
  @IsNotEmpty()
  unit: string;

  @ApiProperty({
    description: 'Observation timestamp (ISO 8601)',
    example: '2025-01-06T10:30:00+08:00',
  })
  @IsString()
  @IsNotEmpty()
  observedAt: string;
}

