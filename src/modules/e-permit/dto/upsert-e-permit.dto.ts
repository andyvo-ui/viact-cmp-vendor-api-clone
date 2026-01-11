import { IsString, IsOptional, IsNumber, IsNotEmpty, IsInt, IsEnum, IsUrl, Min, Max } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { EPermitStatus } from '../enums/e-permit-status.enum';

/**
 * DTO for upserting (insert or update) an e-permit
 * 20.1SW-PTW-001 Push E-Permit data
 */
export class UpsertEPermitDto {
  @ApiProperty({
    description: 'Site ID - either siteId or cicSiteId is required',
    example: 'XPC-CMP',
    required: false,
  })
  @IsString()
  @IsOptional()
  siteId?: string;

  @ApiProperty({
    description: 'CIC Site ID - either siteId or cicSiteId is required',
    example: 1000000001,
    required: false,
  })
  @IsNumber()
  @IsOptional()
  cicSiteId?: number;

  @ApiProperty({
    description: 'E-permit ID - unique identifier for the permit',
    example: '8403438443',
  })
  @IsString()
  @IsNotEmpty()
  epermitId: string;

  @ApiProperty({
    description: 'E-permit Name',
    example: 'xxx e-permit 1',
  })
  @IsString()
  @IsNotEmpty()
  epermitName: string;

  @ApiProperty({
    description: 'PDF file URL',
    example: 'https://xxxxx.pdf',
  })
  @IsString()
  @IsNotEmpty()
  @IsUrl()
  epermitUrl: string;

  @ApiProperty({
    description: 'Status: 1-Applied for, 2-Under approval, 3-Effective, 4-Cancelled, 5-Expired but not cancelled',
    example: EPermitStatus.APPLIED_FOR,
    enum: EPermitStatus,
    enumName: 'EPermitStatus',
  })
  @IsEnum(EPermitStatus)
  @IsInt()
  @Min(1)
  @Max(5)
  status: EPermitStatus;

  @ApiProperty({
    description: 'Expiration Time (ISO 8601)',
    example: '2025-01-10T00:00:01+08:00',
  })
  @IsString()
  @IsNotEmpty()
  expirationTime: string;

  @ApiProperty({
    description: 'Create Time (ISO 8601)',
    example: '2025-01-03T10:19:32+08:00',
  })
  @IsString()
  @IsNotEmpty()
  createTime: string;

  @ApiPropertyOptional({
    description: 'Optional metadata for e-permit',
    example: {},
  })
  @IsOptional()
  metadata?: Record<string, any>;
}

