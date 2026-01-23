import { IsString, IsOptional, IsInt, Min, IsDateString, IsEnum } from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { validSortFields } from '../services/confined-space-alerts.service';

/**
 * DTO for querying Confined Space alerts with filtering, search, sorting, and pagination
 */
export class QueryConfinedSpaceAlertDto {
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
    description: 'Search keyword to filter alerts by alertId, deviceSn, alertType, or alertMessage (searches across all languages)',
    example: 'temperature',
    required: false,
  })
  @IsString()
  @IsOptional()
  keyword?: string;

  @ApiPropertyOptional({
    description: 'Filter by alert type(s). Multiple values can be provided as comma-separated string',
    example: '1,2,3',
    required: false,
  })
  @IsString()
  @IsOptional()
  alertType?: string;

  @ApiPropertyOptional({
    description: 'Filter by alert status (0-Unprocessed, 1-Processing, 2-Processed)',
    example: '0,1,2',
    required: false,
  })
  @IsString()
  @IsOptional()
  alertStatus?: string;

  @ApiPropertyOptional({
    description: 'Filter by start date (ISO 8601)',
    example: '2024-12-01T00:00:00Z',
    required: false,
  })
  @IsDateString()
  @IsOptional()
  from?: string;

  @ApiPropertyOptional({
    description: 'Filter by end date (ISO 8601)',
    example: '2024-12-31T23:59:59Z',
    required: false,
  })
  @IsDateString()
  @IsOptional()
  to?: string;

  @ApiPropertyOptional({
    description: 'Field to sort by. Allowed values: alertTime, createdAt, alertLevel',
    example: 'alertTime',
    enum: validSortFields,
    required: false,
  })
  @IsString()
  @IsEnum(validSortFields)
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
  @Transform(({ value }) => value?.toUpperCase())
  sortOrder?: 'ASC' | 'DESC' = 'DESC';
}
