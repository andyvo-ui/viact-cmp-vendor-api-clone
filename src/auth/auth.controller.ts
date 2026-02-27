import {
  Controller,
  Post,
  Body,
  HttpStatus,
  HttpException,
  InternalServerErrorException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
} from '@nestjs/swagger';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { AxiosError } from 'axios';
import { Public } from '../common/decorators/public.decorator';
import { TokenRequestDto } from './dto/token-request.dto';
import { TokenResponseDto } from './dto/token-response.dto';

@ApiTags('OAuth (v0.12)')
@Controller('oauth')
export class AuthController {
  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {}

  @Public()
  @Post('token')
  @ApiOperation({
    summary: 'Get OAuth2 access token',
    description:
      'Obtain an OAuth2 access token using client credentials grant type. This endpoint forwards the request to UMS API for server-to-server authentication.',
  })
  @ApiBody({
    type: TokenRequestDto,
    description: 'OAuth2 token request with client credentials',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully obtained access token',
    type: TokenResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid request parameters',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Invalid client credentials',
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Failed to communicate with UMS API',
  })
  async getToken(@Body() tokenRequest: TokenRequestDto): Promise<TokenResponseDto> {
    const umsUrl = this.configService.get<string>('CMP_UMS_URL');
    if (!umsUrl) {
      throw new InternalServerErrorException('UMS URL is not configured');
    }

    try {
      const { data } = await firstValueFrom(
        this.httpService.post<TokenResponseDto>(
          `${umsUrl}/api/v1/clients/token`,
          {
            grant_type: tokenRequest.grant_type,
            client_id: tokenRequest.client_id,
            client_secret: tokenRequest.client_secret,
          },
          {
            headers: {
              'Content-Type': 'application/json',
              accept: 'application/json',
            },
          },
        ),
      );

      return data;
    } catch (error) {
      if (error instanceof AxiosError) {
        const status = error.response?.status;
        const data = error.response?.data;
        const message =
          data?.message || data?.error || error.message || 'UMS request failed';

        if (status) {
          throw new HttpException(message, status);
        }

        throw new InternalServerErrorException(
          `Failed to communicate with UMS API: ${error.message}`,
        );
      }
      throw new InternalServerErrorException('An unexpected error occurred');
    }
  }
}
