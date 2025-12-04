import { Controller, Post, Body, UseGuards, Req, HttpStatus, Get, Query } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { Public } from '../common/decorators/public.decorator';
import { ApiException } from '../common/exceptions/api.exception';
import { RESPONSE_CODES } from '../common/constants/response-codes.constant';
import { AuthorizeRequestDto } from './dto/authorize-request.dto';

@ApiTags('OAuth')
@Controller('oauth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Get('authorize')
  @UseGuards(AuthGuard('bearer'))
  @ApiOperation({ 
    summary: 'OAuth 2.0 Authorization Endpoint',
    description: 'Initiates the authorization code flow. Requires user to be authenticated via Bearer token.',
  })
  @ApiResponse({
    status: 200,
    description: 'Authorization successful - returns redirect URL with authorization code',
    schema: {
      type: 'object',
      properties: {
        redirect_url: { 
          type: 'string', 
          example: 'https://example.com/callback?code=abc123&state=xyz',
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Bad Request - Invalid client_id, redirect_uri, or other parameters',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - User must be authenticated',
  })
  async authorize(
    @Query() dto: AuthorizeRequestDto,
    @Req() req: any,
  ) {
    // Validate response_type
    if (dto.response_type !== 'code') {
      throw new ApiException(
        RESPONSE_CODES.INVALID_PARAMETERS,
        'unsupported response_type, only "code" is supported',
        HttpStatus.BAD_REQUEST,
      );
    }

    // Validate code_challenge_method if code_challenge is provided
    if (dto.code_challenge && !dto.code_challenge_method) {
      throw new ApiException(
        RESPONSE_CODES.INVALID_PARAMETERS,
        'code_challenge_method is required when code_challenge is provided',
        HttpStatus.BAD_REQUEST,
      );
    }

    try {
      // Get the authenticated user from the request
      const userId = req.user.userId;

      // Generate authorization code and build redirect URL
      const result = await this.authService.authorize(
        dto.client_id,
        dto.redirect_uri,
        userId,
        dto.scope,
        dto.code_challenge,
        dto.code_challenge_method,
      );

      // Add state parameter if provided (for CSRF protection)
      if (dto.state) {
        const redirectUrl = new URL(result.redirectUrl);
        redirectUrl.searchParams.append('state', dto.state);
        result.redirectUrl = redirectUrl.toString();
      }

      return {
        redirect_url: result.redirectUrl,
      };
    } catch (error) {
      if (error.message === 'Invalid client_id') {
        throw new ApiException(
          RESPONSE_CODES.INVALID_PARAMETERS,
          'invalid client_id',
          HttpStatus.BAD_REQUEST,
        );
      }
      if (error.message === 'Invalid scope requested') {
        throw new ApiException(
          RESPONSE_CODES.INVALID_PARAMETERS,
          'invalid scope requested',
          HttpStatus.BAD_REQUEST,
        );
      }
      throw new ApiException(
        RESPONSE_CODES.GENERAL_ERROR,
        'authorization failed',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Public()
  @Post('token')
  @UseGuards(AuthGuard('oauth2-client-password'))
  @ApiOperation({ summary: 'Get OAuth2 access token' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        grant_type: { type: 'string', example: 'client_credentials', enum: ['client_credentials', 'refresh_token', 'authorization_code'] },
        client_id: { type: 'string', example: 'client_d9e362f3d0fa11f0b562cebf01679bd1' },
        client_secret: { type: 'string', example: 'secret_d9e3740ed0fa11f0b562cebf01679bd1d9e3744ad0fa11f0b562cebf01679bd1' },
        code: { type: 'string', example: '', description: 'Authorization code (required for authorization_code grant type)' },
        redirect_uri: { type: 'string', example: 'https://example.com/callback', description: 'Redirect URI (optional, must match the one used when generating the code)' },
        code_verifier: { type: 'string', example: '', description: 'PKCE code verifier (required if code_challenge was provided)' },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Token generated successfully',
    schema: {
      type: 'object',
      properties: {
        access_token: { type: 'string' },
        token_type: { type: 'string', example: 'Bearer' },
        expires_in: { type: 'number', example: 3600 },
        refresh_token: { type: 'string' },
        scope: {
          type: 'string',
          example: 'smartwatch:read smartwatch:create smartwatch:update smartwatch:delete',
          description: 'Space-delimited list of permissions granted to this token',
        },
      },
    },
  })
  async getToken(@Req() req: any, @Body() body: any) {
    const grantType = body.grant_type;

    if (grantType === 'client_credentials') {
      const client = req.user;
      return this.authService.generateTokens(client, client.userId);
    } else if (grantType === 'refresh_token') {
      const refreshToken = body.refresh_token;
      if (!refreshToken) {
        throw new ApiException(
          RESPONSE_CODES.MISSING_PARAMETERS,
          'missing parameters: refresh_token',
          HttpStatus.BAD_REQUEST,
        );
      }

      const tokens = await this.authService.refreshAccessToken(refreshToken);
      if (!tokens) {
        throw new ApiException(
          RESPONSE_CODES.INVALID_GRANT,
          'invalid refresh token',
          HttpStatus.BAD_REQUEST,
        );
      }

      return tokens;
    } else if (grantType === 'authorization_code') {
      const code = body.code;
      const redirectUri = body.redirect_uri;
      const codeVerifier = body.code_verifier;

      if (!code) {
        throw new ApiException(
          RESPONSE_CODES.MISSING_PARAMETERS,
          'missing parameters: code',
          HttpStatus.BAD_REQUEST,
        );
      }

      const client = req.user;
      const tokens = await this.authService.exchangeAuthorizationCode(
        code,
        client.id,
        redirectUri,
        codeVerifier,
      );

      if (!tokens) {
        throw new ApiException(
          RESPONSE_CODES.INVALID_GRANT,
          'invalid authorization code',
          HttpStatus.BAD_REQUEST,
        );
      }

      return tokens;
    } else {
      throw new ApiException(
        RESPONSE_CODES.UNSUPPORTED_GRANT_TYPE,
        'unsupported grant type',
        HttpStatus.BAD_REQUEST,
      );
    }
  }
}


