import { IsString, IsOptional, IsInt, Min, IsDateString, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * DTO for querying Mobile Plant devices with filtering, search, sorting, and pagination
 * Supports filtering by device serial number, machine type, date range, keyword search (across machineId, id, deviceName, deviceSn, machineType), and custom sorting
 */
export class QueryMobilePlantDeviceDto {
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
    description: 'Filter by machine ID',
    example: 'MACHINE-001',
    required: false,
  })
  @IsString()
  @IsOptional()
  machineId?: string;

  @ApiPropertyOptional({
    description: 'Filter by machine type',
    example: '1',
    required: false,
    type: String,
  })
  @IsString()
  @IsOptional()
  machineType?: string;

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
      'Search keyword to filter devices by machineId, id, deviceName, deviceSn, or machineType. Performs partial match search across all these fields.',
    example: 'MP-DEV-001',
    required: false,
    type: String,
  })
  @IsString()
  @IsOptional()
  keyword?: string;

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
