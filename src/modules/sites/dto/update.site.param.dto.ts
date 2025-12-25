import { IsString, IsOptional, IsDateString, IsNumber } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

/**
 * DTO for updating an existing site
 * All fields are optional for partial updates
 */
export class UpdateSiteDto {
  @ApiPropertyOptional({
    description: 'Company name',
    example: 'Viact Construction Company',
  })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({
    description: 'Autodesk URN',
    example: 'urn:adsk.objects:os.object:test/test.dwg',
  })
  @IsString()
  @IsOptional()
  autodesk_urn?: string;

  @ApiPropertyOptional({
    description: 'Industry',
    example: 'Construction',
  })
  @IsString()
  @IsOptional()
  industry?: string;

  @ApiPropertyOptional({
    description: 'External service site identifier used for integration mapping (must be unique)',
    example: 'EXT-SITE-001',
  })
  @IsString()
  @IsOptional()
  siteId?: string;

  @ApiPropertyOptional({
    description: 'Logo URL',
    example: 'https://example.com/logo.png',
  })
  @IsString()
  @IsOptional()
  logo_url?: string;

  @ApiPropertyOptional({
    description: 'Title',
    example: 'Construction Company',
  })
  @IsString()
  @IsOptional()
  title?: string;

  @ApiPropertyOptional({
    description: 'Organization ID',
    example: 1,
  })
  @Type(() => Number)
  @IsNumber()
  @IsOptional()
  org_id?: number;

  @ApiPropertyOptional({
    description: 'Universal industry-standard key (CIC Site ID) - preferred for cross-platform compatibility',
    example: 1000000001,
  })
  @Type(() => Number)
  @IsNumber()
  @IsOptional()
  cicSiteId?: number;

  @ApiPropertyOptional({
    description: 'Expiration date',
    example: '2024-12-31T23:59:59Z',
  })
  @IsDateString()
  @IsOptional()
  expires_on?: Date;

  @ApiPropertyOptional({
    description: 'Locale settings (JSON object)',
    example: { language: 'en', timezone: 'UTC' },
  })
  @IsOptional()
  locale?: unknown;

  @ApiPropertyOptional({
    description: 'Location information (JSON object)',
    example: { address: '123 Main St', city: 'New York' },
  })
  @IsOptional()
  location?: unknown;
}
