import { IsString, IsOptional, IsDateString, IsNotEmpty } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * DTO for querying Smart Monitoring measurements with date range, timezone, and optional device filter
 */
export class QuerySmartMonitoringMeasurementDto {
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

  @ApiProperty({
    description: 'IANA timezone string for converting timestamps in the response (e.g., "Asia/Singapore", "UTC")',
    example: 'Asia/Singapore',
    required: true,
  })
  @IsString()
  @IsNotEmpty()
  timezone: string;

  @ApiPropertyOptional({
    description: 'Filter by device serial number',
    example: 'SM-DEV-0001',
    required: false,
  })
  @IsString()
  @IsOptional()
  deviceSn?: string;

  @ApiPropertyOptional({
    description: 'Filter by measurement type (e.g., heartRate, temperature, onlineStatus)',
    example: 'heartRate',
    required: false,
  })
  @IsString()
  @IsOptional()
  measurementType?: string;
}
