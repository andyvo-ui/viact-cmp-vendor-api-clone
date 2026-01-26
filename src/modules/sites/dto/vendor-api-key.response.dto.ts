import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * Response DTO for vendor API key
 */
export class VendorApiKeyResponseDto {
  @ApiProperty({ type: Number })
  id: number;

  @ApiProperty({
    type: String,
    description: 'Company code (references Company.company_code)',
  })
  siteId: string;

  @ApiProperty({
    type: String,
    description: 'OAuth2 client ID',
  })
  clientId: string;

  @ApiProperty({
    type: String,
    description: 'OAuth2 client secret',
  })
  clientSecret: string;

  @ApiProperty({
    type: String,
    description: 'OAuth2 authorization URL',
  })
  oauth2Url: string;

  @ApiProperty({
    type: String,
    description: 'Base URL for vendor API endpoints',
  })
  baseUrl: string;

  @ApiPropertyOptional({
    type: Date,
    description: 'Latest time that CMP service pulled data from SP vendor',
  })
  lastSyncedAt?: Date;

  @ApiPropertyOptional({ type: Date })
  createdAt?: Date;

  @ApiPropertyOptional({ type: Date })
  updatedAt?: Date;
}
