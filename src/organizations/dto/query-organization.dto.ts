import { IsString, IsOptional, IsInt, IsEnum, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { OrganizationType } from '../../database/models/organization.model';

/**
 * DTO for querying organizations with filtering and pagination
 */
export class QueryOrganizationDto {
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
    description: 'Filter by organization type',
    enum: OrganizationType,
    required: false,
  })
  @Type(() => Number)
  @IsEnum(OrganizationType)
  @IsOptional()
  type?: OrganizationType;

  @ApiProperty({
    description: 'Filter by parent organization siteId',
    example: 'ORG-001',
    required: false,
  })
  @IsString()
  @IsOptional()
  parentId?: string;

  @ApiProperty({
    description: 'Filter by enable status',
    example: true,
    required: false,
  })
  @Type(() => Boolean)
  @IsOptional()
  enableStatus?: boolean;

  @ApiProperty({
    description: 'Search by name (searches fullName, name, and nameEn)',
    example: 'Viact',
    required: false,
  })
  @IsString()
  @IsOptional()
  searchName?: string;

  @ApiProperty({
    description: 'Filter by region code',
    example: 'CN-GD-SZ',
    required: false,
  })
  @IsString()
  @IsOptional()
  regionCode?: string;

  @ApiProperty({
    description: 'Include child organizations in the response',
    example: true,
    default: false,
    required: false,
  })
  @Type(() => Boolean)
  @IsOptional()
  includeChildren?: boolean = false;

  @ApiProperty({
    description: 'Return only root organizations (parentId is null)',
    example: true,
    required: false,
  })
  @Type(() => Boolean)
  @IsOptional()
  rootOnly?: boolean;
}

/**
 * Response DTO for organization with nested subOrgs
 */
export class OrganizationResponseDto {
  siteId: string;
  cicSiteId?: number;
  type: OrganizationType;
  parentId?: string;
  path?: string;
  level: number;
  fullName: string;
  name?: string;
  nameEn?: string;
  address?: any;
  longitude?: number;
  latitude?: number;
  regionCode?: string;
  enableStatus: boolean;
  projectStatus?: string;
  engineeringNo?: string;
  description?: string;
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
  subOrgs?: OrganizationResponseDto[];
}

