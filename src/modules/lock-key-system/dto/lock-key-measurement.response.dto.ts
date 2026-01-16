import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * Response DTO for a single Lock & Key measurement
 */
export class LockKeyMeasurementResponseDto {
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
    example: 'LK-DEV-0001',
  })
  deviceSn: string;

  @ApiProperty({
    description: 'Measurement type: gsmSignal (GSM signal strength), battery (battery level), event (lock/unlock events), onlineStatus (device online/offline status)',
    example: 'battery',
    enum: ['gsmSignal', 'battery', 'event', 'onlineStatus'],
  })
  measurementType: string;

  @ApiProperty({
    description: 'Data type (String, Number, Integer)',
    example: 'Number',
  })
  dataType: string;

  @ApiProperty({
    description: 'Measurement value (stored as string)',
    example: '85',
  })
  value: string;

  @ApiPropertyOptional({
    description: 'Unit of measurement',
    example: '%',
  })
  unit?: string | null;

  @ApiProperty({
    description: 'Push Time (ISO 8601)',
    example: '2025-01-15T10:30:00Z',
  })
  pushTime: Date;

  @ApiPropertyOptional({
    description: 'Observed Time (ISO 8601) - when the measurement was actually observed',
    example: '2025-01-15T10:29:55Z',
  })
  observedAt?: Date | null;

  @ApiPropertyOptional({
    description: 'Optional measurement metadata (operatorName)',
    example: {
      operatorName: 'John Doe',
    },
  })
  metadata?: {
    operatorName?: string;
  } | null;

  @ApiProperty({
    description: 'Created timestamp',
    example: '2024-12-15T10:30:00Z',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Updated timestamp',
    example: '2024-12-15T10:30:00Z',
  })
  updatedAt: Date;
}

/**
 * Response DTO for Lock & Key measurements list
 */
export class LockKeyMeasurementsListResponseDto {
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
    type: [LockKeyMeasurementResponseDto],
  })
  data: LockKeyMeasurementResponseDto[];
}
