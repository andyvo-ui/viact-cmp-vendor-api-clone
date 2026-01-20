import { IsString, IsOptional, IsInt, Min, IsDateString, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AlertLevel } from 'src/common/enums/alert-level.enum';

/**
 * DTO for querying Scaffold Coupler alerts with filtering, search, and pagination
 */
export class QueryScaffoldCouplerAlertDto {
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
    example: 'battery',
    required: false,
  })
  @IsString()
  @IsOptional()
  keyword?: string;

  @ApiPropertyOptional({
    description: 'Filter by device serial number(s). Multiple values can be provided as comma-separated string',
    example: 'SCF-DEV-0001,SCF-DEV-0002',
    required: false,
  })
  @IsString()
  @IsOptional()
  deviceSn?: string;

  @ApiPropertyOptional({
    description: 'Filter by alert type(s). Multiple values can be provided as comma-separated string',
    example: '1,2,3',
    required: false,
  })
  @IsString()
  @IsOptional()
  alertType?: string;

  @ApiPropertyOptional({
    description: 'Filter by alert level. Allowed values: 0-Notification, 1-Major, 2-Critical',
    example: 1,
    enum: AlertLevel,
    required: false,
  })
  @Type(() => Number)
  @IsEnum(AlertLevel)
  @IsOptional()
  alertLevel?: number;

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
}
