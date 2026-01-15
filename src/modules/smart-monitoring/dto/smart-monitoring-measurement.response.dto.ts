import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * Response DTO for a single Smart Monitoring measurement
 */
export class SmartMonitoringMeasurementResponseDto {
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
    example: 'SM-DEV-0001',
  })
  deviceSn: string;

  @ApiProperty({
    description: 'Measurement type (e.g., heartRate, temperature, onlineStatus)',
    example: 'heartRate',
  })
  measurementType: string;

  @ApiProperty({
    description: 'Data type (String, Number, Integer)',
    example: 'Number',
  })
  dataType: string;

  @ApiProperty({
    description: 'Measurement value (stored as string)',
    example: '72',
  })
  value: string;

  @ApiProperty({
    description: 'Unit of measurement',
    example: 'bpm',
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

  @ApiPropertyOptional({
    description: 'Optional measurement metadata',
  })
  metadata?: {
    zoneId?: string;
    coordinateSystem?: string;
  } | null;
}

/**
 * Response DTO for Smart Monitoring measurements list
 */
export class SmartMonitoringMeasurementsListResponseDto {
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
    type: [SmartMonitoringMeasurementResponseDto],
  })
  data: SmartMonitoringMeasurementResponseDto[];
}
