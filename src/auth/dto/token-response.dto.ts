import { ApiProperty } from '@nestjs/swagger';

export class TokenResponseDto {
  @ApiProperty({
    description: 'OAuth 2.0 access token',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  access_token: string;

  @ApiProperty({
    description: 'Token type',
    example: 'Bearer',
  })
  token_type: string;

  @ApiProperty({
    description: 'Token expiration time in seconds',
    example: 3600,
  })
  expires_in: number;

  @ApiProperty({
    description: 'OAuth 2.0 refresh token (if applicable)',
    example: 'refresh_token_xxx',
    required: false,
  })
  refresh_token?: string;

  @ApiProperty({
    description: 'Token scope (if applicable)',
    example: 'read write',
    required: false,
  })
  scope?: string;
}
