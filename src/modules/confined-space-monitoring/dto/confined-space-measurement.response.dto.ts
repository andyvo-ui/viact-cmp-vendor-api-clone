import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * Response DTO for a single Confined Space measurement
 */
export class ConfinedSpaceMeasurementResponseDto {
  @ApiProperty({
    description: 'Measurement ID',
    example: 1,
  })
  id: number;

  @ApiProperty({
    description: 'Site ID',
    example: 'SITE-001',
  })
  siteId: string;

  @ApiPropertyOptional({
    description: 'CIC Site ID',
    example: 1234567890,
  })
  cicSiteId?: number;

  @ApiProperty({
    description: 'Device Serial Number',
    example: 'CS-DEV-0001',
  })
  deviceSn: string;

  @ApiProperty({
    description: 'Measurement type (e.g., temperature, o2, humidity)',
    example: 'temperature',
  })
  measurementType: string;

  @ApiProperty({
    description: 'Data type (String, Number, Integer)',
    example: 'Number',
  })
  dataType: string;

  @ApiProperty({
    description: 'Measurement value (stored as string)',
    example: '25.5',
  })
  value: string;

  @ApiProperty({
    description: 'Unit of measurement',
    example: '°C',
  })
  unit: string;

  @ApiProperty({
    description: 'Push Time (ISO 8601) - converted to client timezone',
    example: '2025-01-15T10:30:00+08:00',
  })
  pushTime: string;

  @ApiPropertyOptional({
    description: 'Observed Time (ISO 8601) - converted to client timezone',
    example: '2025-01-15T10:29:55+08:00',
  })
  observedAt?: string | null;
}

/**
 * Response DTO for Confined Space measurements list
 */
export class ConfinedSpaceMeasurementsListResponseDto {
  @ApiProperty({
    description: 'Response code',
    example: 10000,
  })
  code: number;

  @ApiProperty({
    description: 'Response message',
    example: 'success',
  })
  msg: string;

  @ApiProperty({
    description: 'Array of measurements',
    type: [ConfinedSpaceMeasurementResponseDto],
  })
  data: ConfinedSpaceMeasurementResponseDto[];
}
