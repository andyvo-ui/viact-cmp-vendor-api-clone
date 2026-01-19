import { IsString, IsOptional, IsInt, Min, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { EPermitStatus } from '../enums/e-permit-status.enum';

/**
 * DTO for querying E-Permits with filtering, search, sorting, and pagination
 * Supports filtering by status(es), keyword search across epermitId and epermitName,
 * and custom sorting by various fields
 */
export class QueryEPermitDto {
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
      'Filter by status(es). Multiple values can be provided as comma-separated string. Valid values: 1 (Applied for), 2 (Under approval), 3 (Effective), 4 (Cancelled), 5 (Expired but not cancelled). Example: "1,2,3"',
    example: '1,2,3',
    required: false,
    type: String,
  })
  @IsString()
  @IsOptional()
  status?: string;

  @ApiPropertyOptional({
    description:
      'Filter by permit status(es). Multiple values can be provided as comma-separated string. Valid values: 1 (Applied for), 2 (Under approval), 3 (Effective), 4 (Cancelled), 5 (Expired but not cancelled). Example: "1,2,3". This is an alias for the status parameter.',
    example: '1,2,3',
    required: false,
    type: String,
  })
  @IsString()
  @IsOptional()
  permitStatus?: string;

  @ApiPropertyOptional({
    description:
      'Search keyword to filter e-permits by epermitId or epermitName. Performs partial match search across both fields.',
    example: '8403438443',
    required: false,
    type: String,
  })
  @IsString()
  @IsOptional()
  keyword?: string;

  @ApiPropertyOptional({
    description: 'Field to sort by. Allowed values: createdAt, expirationTime, createTime, epermitName',
    example: 'createdAt',
    enum: ['createdAt', 'expirationTime', 'createTime', 'epermitName'],
    required: false,
  })
  @IsString()
  @IsEnum(['createdAt', 'expirationTime', 'createTime', 'epermitName'])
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
