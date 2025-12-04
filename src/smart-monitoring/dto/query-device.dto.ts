import {
  IsString,
  IsOptional,
  IsNumber,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { PaginationDto } from '../../common/dto/pagination.dto';

/**
 * DTO for querying smart monitoring devices
 */
export class QueryDeviceDto extends PaginationDto {
  @ApiProperty({
    description: 'Filter by Site ID',
    example: 'SITE-001',
    required: false,
  })
  @IsString()
  @IsOptional()
  siteId?: string;

  @ApiProperty({
    description: 'Filter by CIC Site ID',
    example: 1234567890,
    required: false,
  })
  @Type(() => Number)
  @IsNumber()
  @IsOptional()
  cicSiteId?: number;

  @ApiProperty({
    description: 'Filter by Device Serial Number',
    example: 'DEV-SN-12345',
    required: false,
  })
  @IsString()
  @IsOptional()
  deviceSn?: string;

  @ApiProperty({
    description: 'Search by Device Name (partial match)',
    example: 'Smart Monitoring',
    required: false,
  })
  @IsString()
  @IsOptional()
  searchName?: string;
}

