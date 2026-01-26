import { IsString, IsOptional, IsInt, Min, IsDateString, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UNIFIED_ALERT_SORT_FIELDS } from '../constants/unified-alert-sort-fields.constant';

/**
 * DTO for querying Unified alerts with filtering, search, sorting, and pagination
 * Supports filtering by device serial number, alert ID, alert type, alert level, alert status, date range, and keyword search
 */
export class QueryUnifiedAlertDto {
  @ApiProperty({
    description: 'Page number for pagination',
    example: 1,
    default: 1,
    required: false,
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
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  pageSize?: number = 20;

  @ApiPropertyOptional({
    description: 'Filter by device serial number(s). Multiple values can be provided as comma-separated string',
    example: 'SN-8655078237,SN-8655078238',
    required: false,
  })
  @IsString()
  @IsOptional()
  deviceSn?: string;

  @ApiPropertyOptional({
    description: 'Filter by alert ID',
    example: '434803328403',
    required: false,
  })
  @IsString()
  @IsOptional()
  alertId?: string;

  @ApiPropertyOptional({
    description: 'Filter by alert type(s). Multiple values can be provided as comma-separated string',
    example: 'type1,type2',
    required: false,
  })
  @IsString()
  @IsOptional()
  alertType?: string;

  @ApiPropertyOptional({
    description: 'Filter by alert level (0-Notification, 1-Major, 2-Critical)',
    example: 1,
    required: false,
  })
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  alertLevel?: number;

  @ApiPropertyOptional({
    description: 'Filter by alert status(es). Multiple values can be provided as comma-separated string (0-Unprocessed, 1-Processing, 2-Processed)',
    example: '0,1',
    required: false,
  })
  @IsString()
  @IsOptional()
  alertStatus?: string;

  @ApiPropertyOptional({
    description: 'Filter by start date (ISO 8601 format). Filters alerts based on alertTime field',
    example: '2024-12-01T00:00:00Z',
    required: false,
    format: 'date-time',
  })
  @IsDateString()
  @IsOptional()
  from?: string;

  @ApiPropertyOptional({
    description: 'Filter by end date (ISO 8601 format). Filters alerts based on alertTime field',
    example: '2024-12-31T23:59:59Z',
    required: false,
    format: 'date-time',
  })
  @IsDateString()
  @IsOptional()
  to?: string;

  @ApiPropertyOptional({
    description: 'Search keyword to filter alerts by alertId, deviceSn, alertType, or alertMessage (searches across all languages: en-HK, zh-HK, zh-CN)',
    example: 'alert',
    required: false,
  })
  @IsString()
  @IsOptional()
  keyword?: string;

  @ApiPropertyOptional({
    description: 'Field to sort by. Allowed values: deviceSn, alertId, alertLevel, alertStatus, alertTime',
    example: 'alertTime',
    enum: UNIFIED_ALERT_SORT_FIELDS,
    required: false,
  })
  @IsString()
  @IsEnum(UNIFIED_ALERT_SORT_FIELDS)
  @IsOptional()
  sortBy?: string;

  @ApiPropertyOptional({
    description: 'Sort order. ASC for ascending, DESC for descending',
    example: 'DESC',
    enum: ['ASC', 'DESC'],
    default: 'DESC',
    required: false,
  })
  @IsString()
  @IsEnum(['ASC', 'DESC'])
  @IsOptional()
  sortOrder?: 'ASC' | 'DESC' = 'DESC';
}
