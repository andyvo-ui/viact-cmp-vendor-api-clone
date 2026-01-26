import { IsString, IsOptional, IsInt, Min, IsDateString, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UNIFIED_DEVICE_SORT_FIELDS } from '../constants/unified-device-sort-fields.constant';

/**
 * DTO for querying Unified devices with filtering, search, sorting, and pagination
 * Supports filtering by device serial number, date range, keyword search (across deviceSn, deviceName, id), and custom sorting
 */
export class QueryUnifiedDeviceDto {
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
    description: 'Filter by device serial number',
    example: 'SN-8655078237',
    required: false,
  })
  @IsString()
  @IsOptional()
  deviceSn?: string;

  @ApiPropertyOptional({
    description: 'Filter by start date (ISO 8601 format). Filters devices based on pushTime field',
    example: '2024-12-01T00:00:00Z',
    required: false,
    format: 'date-time',
  })
  @IsDateString()
  @IsOptional()
  from?: string;

  @ApiPropertyOptional({
    description: 'Filter by end date (ISO 8601 format). Filters devices based on pushTime field',
    example: '2024-12-31T23:59:59Z',
    required: false,
    format: 'date-time',
  })
  @IsDateString()
  @IsOptional()
  to?: string;

  @ApiPropertyOptional({
    description:
      'Search keyword to filter devices by deviceSn, deviceName, or id. Performs partial match search across all these fields. If keyword is numeric, also searches by id.',
    example: 'SN-8655078237',
    required: false,
    type: String,
  })
  @IsString()
  @IsOptional()
  keyword?: string;

  @ApiPropertyOptional({
    description: 'Field to sort by. Allowed values: createdAt, pushTime, deviceName, deviceSn',
    example: 'createdAt',
    enum: UNIFIED_DEVICE_SORT_FIELDS,
    required: false,
  })
  @IsString()
  @IsEnum(UNIFIED_DEVICE_SORT_FIELDS)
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
