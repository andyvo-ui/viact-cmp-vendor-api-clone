import { IsString, IsOptional, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * DTO for querying Mobile Plant devices with filtering and pagination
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
    description: 'Search by device name',
    example: 'Mobile Plant Device 1',
    required: false,
  })
  @IsString()
  @IsOptional()
  searchName?: string;
}
