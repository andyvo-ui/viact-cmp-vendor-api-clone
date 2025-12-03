import { IsString, IsNotEmpty, IsOptional, IsIn } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AuthorizeRequestDto {
  @ApiProperty({
    description: 'OAuth 2.0 client ID',
    example: 'client_xxx',
  })
  @IsString()
  @IsNotEmpty()
  client_id: string;

  @ApiProperty({
    description: 'OAuth 2.0 response type',
    example: 'code',
    enum: ['code'],
  })
  @IsString()
  @IsNotEmpty()
  @IsIn(['code'])
  response_type: string;

  @ApiProperty({
    description: 'Redirect URI where the authorization code will be sent',
    example: 'https://example.com/callback',
  })
  @IsString()
  @IsNotEmpty()
  redirect_uri: string;

  @ApiProperty({
    description: 'Requested scope (space-delimited)',
    example: 'smartwatch:read smartwatch:create',
    required: false,
  })
  @IsString()
  @IsOptional()
  scope?: string;

  @ApiProperty({
    description: 'State parameter for CSRF protection',
    example: 'random_state_string',
    required: false,
  })
  @IsString()
  @IsOptional()
  state?: string;

  @ApiProperty({
    description: 'PKCE code challenge',
    example: 'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM',
    required: false,
  })
  @IsString()
  @IsOptional()
  code_challenge?: string;

  @ApiProperty({
    description: 'PKCE code challenge method',
    example: 'S256',
    enum: ['S256', 'plain'],
    required: false,
  })
  @IsString()
  @IsOptional()
  @IsIn(['S256', 'plain'])
  code_challenge_method?: string;
}

