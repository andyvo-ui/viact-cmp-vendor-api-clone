import { IsString, IsOptional, IsNumber, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

/**
 * DTO for querying devices with pagination and filtering
 * CIC 18.6HW-GD-006 Query devices data (optional)
 */
export class QueryDeviceDto {
  @ApiProperty({
    description: 'Page number (1-based)',
    example: 1,
    required: false,
    default: 1,
  })
  @IsNumber()
  @Min(1)
  @IsOptional()
  @Type(() => Number)
  page?: number = 1;

  @ApiProperty({
    description: 'Number of items per page',
    example: 10,
    required: false,
    default: 10,
  })
  @IsNumber()
  @Min(1)
  @IsOptional()
  @Type(() => Number)
  limit?: number = 10;

  @ApiProperty({
    description: 'Filter by Site ID',
    example: 'ORG-VIACT-001',
    required: false,
  })
  @IsString()
  @IsOptional()
  siteId?: string;

  @ApiProperty({
    description: 'Filter by CIC Site ID',
    example: 1000000001,
    required: false,
  })
  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  cicSiteId?: number;

  @ApiProperty({
    description: 'Filter by Device Serial Number',
    example: 'FS8162402058',
    required: false,
  })
  @IsString()
  @IsOptional()
  deviceSn?: string;

  @ApiProperty({
    description: 'Search by Device Name or Space Name',
    example: 'CEP',
    required: false,
  })
  @IsString()
  @IsOptional()
  searchName?: string;
}

