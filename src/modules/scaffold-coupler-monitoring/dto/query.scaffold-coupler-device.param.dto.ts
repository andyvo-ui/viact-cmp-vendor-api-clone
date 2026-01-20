import { IsString, IsOptional, IsInt, Min, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * DTO for querying Scaffold Coupler devices with filtering, search, sorting, and pagination
 */
export class QueryScaffoldCouplerDeviceDto {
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
    example: 'SCF-DEV-001',
    required: false,
  })
  @IsString()
  @IsOptional()
  keyword?: string;

  @ApiPropertyOptional({
    description: 'Filter by device type. Allowed values: 1-binary, 2-qizai, 3-drawcord',
    example: 1,
    enum: [1, 2, 3],
    required: false,
  })
  @Type(() => Number)
  @IsEnum([1, 2, 3])
  @IsOptional()
  deviceType?: number;

  @ApiPropertyOptional({
    description: 'Filter by device direction. Allowed values: east, south, west, north',
    example: 'east',
    required: false,
  })
  @IsString()
  @IsOptional()
  direction?: string;

  @ApiPropertyOptional({
    description: 'Field to sort by. Allowed values: createdAt, deviceName',
    example: 'createdAt',
    enum: ['createdAt', 'deviceName'],
    required: false,
  })
  @IsString()
  @IsEnum(['createdAt', 'deviceName'])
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
