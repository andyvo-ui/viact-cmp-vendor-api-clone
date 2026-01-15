import { IsString, IsOptional, IsInt, Min, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * DTO for querying Smart Monitoring devices with filtering, search, sorting, and pagination
 */
export class QuerySmartMonitoringDeviceDto {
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
    description: 'Search keyword to filter devices by deviceName or deviceSn. Performs partial match search across these fields.',
    example: 'SM-DEV-001',
    required: false,
  })
  @IsString()
  @IsOptional()
  keyword?: string;

  @ApiPropertyOptional({
    description: 'Filter by online status from latest measurement. Filters devices based on onlineStatus measurement value (e.g., "online", "offline")',
    example: 'online',
    required: false,
  })
  @IsString()
  @IsOptional()
  onlineStatus?: string;

  @ApiPropertyOptional({
    description: 'Field to sort by. Allowed values: createdAt, pushTime, deviceName',
    example: 'createdAt',
    enum: ['createdAt', 'pushTime', 'deviceName'],
    required: false,
  })
  @IsString()
  @IsEnum(['createdAt', 'pushTime', 'deviceName'])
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
