import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MinLength,
  IsOptional,
  IsNumber,
  ValidateNested,
  IsEnum,
} from 'class-validator';
import { Type } from 'class-transformer';
import { AddressDto } from '../../organizations/dto/address.dto';
import { OrganizationType } from '../../database/models/organization.model';

export class RegisterDto {
  // User Information
  @ApiProperty({ example: 'user@example.com', description: 'User email address' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 'Password123!', description: 'User password (min 8 characters)' })
  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  password: string;

  @ApiProperty({ example: 'John', required: false, description: 'User first name' })
  @IsString()
  @IsOptional()
  firstName?: string;

  @ApiProperty({ example: 'Doe', required: false, description: 'User last name' })
  @IsString()
  @IsOptional()
  lastName?: string;

  // Organization Information (Required)
  @ApiProperty({
    example: 'My Construction Company',
    description: 'Full name of the organization (required)',
  })
  @IsString()
  @IsNotEmpty()
  organizationFullName: string;

  @ApiProperty({
    example: 'My Company',
    description: 'Short name of the organization',
    required: false,
  })
  @IsString()
  @IsOptional()
  organizationName?: string;

  @ApiProperty({
    example: 'My Construction Company',
    description: 'English name of the organization',
    required: false,
  })
  @IsString()
  @IsOptional()
  organizationNameEn?: string;

  @ApiProperty({
    example: 1234567890,
    description: 'CIC Site ID (universal industry-standard key for cross-platform compatibility)',
    required: false,
  })
  @IsNumber()
  @IsOptional()
  cicSiteId?: number;

  @ApiProperty({
    description: 'Organization type (default: 1 for Organization)',
    example: OrganizationType.ORGANIZATION,
    enum: OrganizationType,
    default: OrganizationType.ORGANIZATION,
    required: false,
  })
  @IsEnum(OrganizationType)
  @IsOptional()
  organizationType?: OrganizationType = OrganizationType.ORGANIZATION;

  @ApiProperty({
    description: 'Organization address',
    type: AddressDto,
    required: false,
  })
  @ValidateNested()
  @Type(() => AddressDto)
  @IsOptional()
  organizationAddress?: AddressDto;

  @ApiProperty({
    example: 114.0579,
    description: 'Organization longitude coordinate',
    required: false,
  })
  @IsNumber()
  @IsOptional()
  organizationLongitude?: number;

  @ApiProperty({
    example: 22.5431,
    description: 'Organization latitude coordinate',
    required: false,
  })
  @IsNumber()
  @IsOptional()
  organizationLatitude?: number;

  @ApiProperty({
    example: 'CN-GD-SZ',
    description: 'Organization region code',
    required: false,
  })
  @IsString()
  @IsOptional()
  organizationRegionCode?: string;

  @ApiProperty({
    example: 'Leading construction management company',
    description: 'Organization description',
    required: false,
  })
  @IsString()
  @IsOptional()
  organizationDescription?: string;
}


