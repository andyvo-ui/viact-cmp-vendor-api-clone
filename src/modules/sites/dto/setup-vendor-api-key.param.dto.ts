import { IsString, IsNotEmpty, IsUrl } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * DTO for setting up vendor API key (OAuth2 credentials)
 */
export class SetupVendorApiKeyDto {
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
