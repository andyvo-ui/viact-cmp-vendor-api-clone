import { IsString, IsNotEmpty, IsUrl, IsOptional, IsNumber } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

/**
 * DTO for setting up vendor API key (OAuth2 credentials)
 */
export class SetupVendorApiKeyDto {
  @ApiPropertyOptional({
    description: 'Company siteId (external service site identifier)',
    example: 'EXT-SITE-001',
  })
  @IsString()
  @IsOptional()
  siteId?: string;

  @ApiPropertyOptional({
    description: 'Company cicSiteId (CIC Site ID)',
    example: 1000000001,
  })
  @Type(() => Number)
  @IsNumber()
  @IsOptional()
  cicSiteId?: number;

  @ApiProperty({
    description: 'OAuth2 client ID',
    example: 'client-id-12345',
  })
  @IsString()
  @IsNotEmpty()
  clientId: string;

  @ApiProperty({
    description: 'OAuth2 client secret',
    example: 'client-secret-67890',
  })
  @IsString()
  @IsNotEmpty()
  clientSecret: string;

  @ApiProperty({
    description: 'OAuth2 authorization URL',
    example: 'https://vendor.example.com/oauth2/authorize',
  })
  @IsString()
  @IsNotEmpty()
  @IsUrl({}, { message: 'oauth2Url must be a valid URL' })
  oauth2Url: string;

  @ApiProperty({
    description: 'Base URL for vendor API endpoints',
    example: 'https://api.vendor.example.com',
  })
  @IsString()
  @IsNotEmpty()
  @IsUrl({}, { message: 'baseUrl must be a valid URL' })
  baseUrl: string;
}
