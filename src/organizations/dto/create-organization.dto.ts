import {
  IsString,
  IsOptional,
  IsInt,
  IsBoolean,
  IsNumber,
  IsEnum,
  ValidateNested,
  IsNotEmpty,
  Min,
  Max,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { AddressDto } from './address.dto';
import { OrganizationType } from '../../database/models/organization.model';

/**
 * DTO for creating a new organization/site
 */
export class CreateOrganizationDto {
  @ApiProperty({
    description: 'Internal system key for the site/organization (auto-generated if not provided)',
    example: 'ORG-001',
    required: false,
  })
  @IsString()
  @IsOptional()
  siteId?: string;

  @ApiProperty({
    description: 'Universal industry-standard key (CIC Site ID) - preferred for cross-platform compatibility',
    example: 1234567890,
    required: false,
  })
  @IsNumber()
  @IsOptional()
  cicSiteId?: number;

  @ApiProperty({
    description: 'Organization type: 1=Organization, 2=Project, 3=Department',
    example: OrganizationType.ORGANIZATION,
    enum: OrganizationType,
  })
  @IsEnum(OrganizationType)
  type: OrganizationType;

  @ApiProperty({
    description: 'Parent organization siteId - null for top-level organizations',
    example: 'ORG-001',
    required: false,
  })
  @IsString()
  @IsOptional()
  parentId?: string;

  @ApiProperty({
    description: 'Full name of the organization/site',
    example: 'Viact Construction Management Platform',
  })
  @IsString()
  @IsNotEmpty()
  fullName: string;

  @ApiProperty({
    description: 'Short name or display name',
    example: 'Viact CMP',
    required: false,
  })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({
    description: 'English name for multilingual support',
    example: 'Viact CMP',
    required: false,
  })
  @IsString()
  @IsOptional()
  nameEn?: string;

  @ApiProperty({
    description: 'Address object with detailed location information',
    type: AddressDto,
    required: false,
  })
  @ValidateNested()
  @Type(() => AddressDto)
  @IsOptional()
  address?: AddressDto;

  @ApiProperty({
    description: 'Longitude coordinate',
    example: 114.0579,
    required: false,
  })
  @IsNumber()
  @Min(-180)
  @Max(180)
  @IsOptional()
  longitude?: number;

  @ApiProperty({
    description: 'Latitude coordinate',
    example: 22.5431,
    required: false,
  })
  @IsNumber()
  @Min(-90)
  @Max(90)
  @IsOptional()
  latitude?: number;

  @ApiProperty({
    description: 'Region code for geographic classification',
    example: 'CN-GD-SZ',
    required: false,
  })
  @IsString()
  @IsOptional()
  regionCode?: string;

  @ApiProperty({
    description: 'Enable/disable status of the organization',
    example: true,
    default: true,
  })
  @IsBoolean()
  @IsOptional()
  enableStatus?: boolean;

  @ApiProperty({
    description: 'Project status (only for type=2 projects)',
    example: 'Active',
    required: false,
  })
  @IsString()
  @IsOptional()
  projectStatus?: string;

  @ApiProperty({
    description: 'Engineering number (only for type=2 projects)',
    example: 'ENG-2024-001',
    required: false,
  })
  @IsString()
  @IsOptional()
  engineeringNo?: string;

  @ApiProperty({
    description: 'Additional notes or description',
    required: false,
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    description: 'Flexible metadata field for future extensibility',
    example: { customField1: 'value1', customField2: 'value2' },
    required: false,
  })
  @IsOptional()
  metadata?: Record<string, any>;
}

