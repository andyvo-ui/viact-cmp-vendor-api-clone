import { BadRequestException, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AxiosError } from 'axios';
import { throwError } from 'rxjs';
import { HttpModule, HttpService } from '@nestjs/axios';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthController } from './auth.controller';
import { TokenRequestDto } from './dto/token-request.dto';

describe('AuthController - getToken (TC-05)', () => {
  let controller: AuthController;
  let httpService: HttpService;
  let configService: ConfigService;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [ConfigModule.forRoot({ isGlobal: false }), HttpModule],
      controllers: [AuthController],
      providers: [ConfigService],
    })
      .overrideProvider(ConfigService)
      .useValue({
        get: (key: string) => {
          if (key === 'CMP_UMS_URL') {
            return 'https://ums.example.com';
          }
          return undefined;
        },
      })
      .compile();

    controller = moduleRef.get<AuthController>(AuthController);
    httpService = moduleRef.get<HttpService>(HttpService);
    configService = moduleRef.get<ConfigService>(ConfigService);
  });

  it('expected behaviour for TC-05: UMS 404 error should map to 404 to client', async () => {
    const tokenRequest: TokenRequestDto = {
      grant_type: 'client_credentials',
      client_id: 'non-existent-client',
      client_secret: 'dummy-secret',
    };

    const axiosError = new AxiosError(
      'Client not found',
      'ERR_BAD_REQUEST',
      { headers: {} } as any,
      {},
      {
        status: 404,
        statusText: 'Not Found',
        headers: {} as any,
        config: { headers: {} } as any,
        data: { message: 'Client not found' },
      },
    );

    jest.spyOn(httpService, 'post').mockReturnValueOnce(throwError(() => axiosError));

    await expect(controller.getToken(tokenRequest)).rejects.toBeInstanceOf(NotFoundException);
  });

  it('keeps existing mapping for 400/401 as 400 (BadRequest)', async () => {
    const tokenRequest: TokenRequestDto = {
      grant_type: 'client_credentials',
      client_id: 'invalid-client',
      client_secret: 'wrong-secret',
    };

    const axiosError = new AxiosError(
      'Invalid client credentials',
      'ERR_BAD_REQUEST',
      { headers: {} } as any,
      {},
      {
        status: 401,
        statusText: 'Unauthorized',
        headers: {} as any,
        config: { headers: {} } as any,
        data: { message: 'Invalid client credentials' },
      },
    );

    jest.spyOn(httpService, 'post').mockReturnValueOnce(throwError(() => axiosError));

    await expect(controller.getToken(tokenRequest)).rejects.toBeInstanceOf(BadRequestException);
  });
});

