import { IsString, IsOptional, IsInt, Min, IsDateString } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * DTO for querying Tower Crane alerts with filtering and pagination
 * Supports filtering by device serial number(s), alert ID, alert type(s), alert level, alert status(es),
 * date range, and keyword search across multiple fields.
 * Multiple values can be provided as comma-separated strings for deviceSn, alertType, and alertStatus.
 */
export class QueryTowerCraneAlertDto {
  @ApiProperty({
    description: 'Page number for pagination',
    example: 1,
    default: 1,
    required: false,
    type: Number,
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  page?: number = 1;

  @ApiProperty({
    description: 'Number of items per page',
    example: 20,
    default: 20,
    required: false,
    type: Number,
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  pageSize?: number = 20;

  @ApiPropertyOptional({
    description:
      'Filter by device serial number(s). Multiple values can be provided as comma-separated string (e.g., "DEV-SN-12345,DEV-SN-67890")',
    example: 'TC-DEV-12345,TC-DEV-67890',
    required: false,
    type: String,
  })
  @IsString()
  @IsOptional()
  deviceSn?: string;

  @ApiPropertyOptional({
    description: 'Filter by alert ID',
    example: 'ALERT-20241204-001',
    required: false,
    type: String,
  })
  @IsString()
  @IsOptional()
  alertId?: string;

  @ApiPropertyOptional({
    description:
      'Filter by alert type(s). Multiple values can be provided as comma-separated string (e.g., "people-in-lifting-range,overload")',
    example: 'people-in-lifting-range,overload',
    required: false,
    type: String,
  })
  @IsString()
  @IsOptional()
  alertType?: string;

  @ApiPropertyOptional({
    description: 'Filter by alert level. Valid values: 0 (Notification), 1 (Major), 2 (Critical)',
    example: 1,
    enum: [0, 1, 2],
    required: false,
    type: Number,
  })
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  alertLevel?: number;

  @ApiPropertyOptional({
    description:
      'Filter by alert status(es). Multiple values can be provided as comma-separated string. Valid values: 0 (Unprocessed), 1 (Processing), 2 (Processed). Example: "0,1"',
    example: '0,1',
    required: false,
    type: String,
  })
  @IsString()
  @IsOptional()
  alertStatus?: string;

  @ApiPropertyOptional({
    description:
      'Filter by start date (ISO 8601 format). Filters alerts based on alertTime field. Example: "2024-12-01T00:00:00Z"',
    example: '2024-12-01T00:00:00Z',
    required: false,
    format: 'date-time',
  })
  @IsDateString()
  @IsOptional()
  startDate?: string;

  @ApiPropertyOptional({
    description:
      'Filter by end date (ISO 8601 format). Filters alerts based on alertTime field. Example: "2024-12-31T23:59:59Z"',
    example: '2024-12-31T23:59:59Z',
    required: false,
    format: 'date-time',
  })
  @IsDateString()
  @IsOptional()
  endDate?: string;

  @ApiPropertyOptional({
    description:
      'Search keyword to filter alerts by alertId, deviceSn, alertType, or alertMessage (searches across all languages in the multilingual alertMessage JSON field). Performs partial match search.',
    example: 'people',
    required: false,
    type: String,
  })
  @IsString()
  @IsOptional()
  keyword?: string;
}
