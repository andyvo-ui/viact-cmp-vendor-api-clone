import { IsString, IsOptional, IsInt, Min, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * DTO for querying sites with filtering and pagination
 */
export class QuerySiteDto {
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

  @ApiProperty({
    description: 'Filter by organization ID',
    example: 1,
    required: false,
  })
  @Type(() => Number)
  @IsNumber()
  @IsOptional()
  org_id?: number;

  @ApiPropertyOptional({
    description: 'Filter by external service site identifier',
    example: 'EXT-SITE-001',
    required: false,
  })
  @IsString()
  @IsOptional()
  siteId?: string;

  @ApiPropertyOptional({
    description: 'Filter by CIC Site ID',
    example: 1000000001,
    required: false,
  })
  @Type(() => Number)
  @IsNumber()
  @IsOptional()
  cicSiteId?: number;

  @ApiProperty({
    description: 'Search by site name or code',
    example: 'Viact',
    required: false,
  })
  @IsString()
  @IsOptional()
  searchName?: string;

  @ApiProperty({
    description: 'Filter by industry',
    example: 'Construction',
    required: false,
  })
  @IsString()
  @IsOptional()
  industry?: string;

  @ApiProperty({
    description: 'Include organization details in the response',
    example: true,
    default: false,
    required: false,
  })
  @Type(() => Boolean)
  @IsOptional()
  includeOrg?: boolean = false;
}

