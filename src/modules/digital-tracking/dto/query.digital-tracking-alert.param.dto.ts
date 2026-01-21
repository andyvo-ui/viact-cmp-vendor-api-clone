import { IsString, IsOptional, IsInt, Min, IsDateString } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * DTO for querying Digital Tracking alerts with filtering, search, and pagination
 * Used by CMP Digital Tracking alerts API
 */
export class QueryDigitalTrackingAlertDto {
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
    description:
      'Search keyword to filter alerts by alertId, deviceSn, alertType, or alertMessage (searches across all languages)',
    example: 'certificate',
    required: false,
  })
  @IsString()
  @IsOptional()
  keyword?: string;

  @ApiPropertyOptional({
    description:
      'Filter by device serial number(s). Multiple values can be provided as comma-separated string',
    example: '9125-0007,9125-0008',
    required: false,
  })
  @IsString()
  @IsOptional()
  deviceSn?: string;

  @ApiPropertyOptional({
    description:
      'Filter by alert type(s). Multiple values can be provided as comma-separated string',
    example: '1,2',
    required: false,
  })
  @IsString()
  @IsOptional()
  alertType?: string;

  @ApiPropertyOptional({
    description: 'Filter by start date (ISO 8601)',
    example: '2025-01-01T00:00:00Z',
    required: false,
  })
  @IsDateString()
  @IsOptional()
  from?: string;

  @ApiPropertyOptional({
    description: 'Filter by end date (ISO 8601)',
    example: '2025-01-31T23:59:59Z',
    required: false,
  })
  @IsDateString()
  @IsOptional()
  to?: string;
}

