import { IsString, IsOptional, IsInt, Min, IsNumber, IsDateString } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * DTO for querying AI Monitoring alerts with filtering and pagination
 */
export class QueryAiAlertDto {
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
    example: 'DEV-SN-12345',
    required: false,
  })
  @IsString()
  @IsOptional()
  deviceSn?: string;

  @ApiPropertyOptional({
    description: 'Filter by alert ID',
    example: 'ALERT-20241204-001',
    required: false,
  })
  @IsString()
  @IsOptional()
  alertId?: string;

  @ApiPropertyOptional({
    description: 'Filter by alert type',
    example: 1,
    required: false,
  })
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  alertType?: number;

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
    description: 'Filter by alert status (0-Unprocessed, 1-Processing, 2-Processed)',
    example: 0,
    required: false,
  })
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  alertStatus?: number;

  @ApiPropertyOptional({
    description: 'Filter by start date (ISO 8601)',
    example: '2024-12-01T00:00:00Z',
    required: false,
  })
  @IsDateString()
  @IsOptional()
  startDate?: string;

  @ApiPropertyOptional({
    description: 'Filter by end date (ISO 8601)',
    example: '2024-12-31T23:59:59Z',
    required: false,
  })
  @IsDateString()
  @IsOptional()
  endDate?: string;
}

