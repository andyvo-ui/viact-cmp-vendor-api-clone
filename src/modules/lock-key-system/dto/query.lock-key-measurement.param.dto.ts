import { IsString, IsOptional, IsDateString, IsNotEmpty } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * DTO for querying Lock & Key measurements with date range and optional device filter
 */
export class QueryLockKeyMeasurementDto {
  @ApiProperty({
    description: 'Start date for measurement query (ISO 8601 format). Results will be filtered by observedAt field.',
    example: '2025-01-15T00:00:00+08:00',
    required: true,
    format: 'date-time',
  })
  @IsDateString()
  @IsNotEmpty()
  from: string;

  @ApiProperty({
    description: 'End date for measurement query (ISO 8601 format). Results will be filtered by observedAt field.',
    example: '2025-01-15T23:59:59+08:00',
    required: true,
    format: 'date-time',
  })
  @IsDateString()
  @IsNotEmpty()
  to: string;

  @ApiPropertyOptional({
    description: 'Filter by device serial number',
    example: 'LK-DEV-0001',
    required: false,
  })
  @IsString()
  @IsOptional()
  deviceSn?: string;

  @ApiPropertyOptional({
    description: 'Filter by measurement type. Allowed values: gsmSignal (GSM signal strength), battery (battery level), event (lock/unlock events), onlineStatus (device online/offline status)',
    example: 'battery',
    enum: ['gsmSignal', 'battery', 'event', 'onlineStatus'],
    required: false,
  })
  @IsString()
  @IsOptional()
  measurementType?: string;
}
