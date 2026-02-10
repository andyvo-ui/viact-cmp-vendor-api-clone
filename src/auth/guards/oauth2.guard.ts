import { Injectable, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Reflector } from '@nestjs/core';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

import { IS_PUBLIC_KEY } from '../../common/decorators/public.decorator';

@Injectable()
export class OAuth2Guard extends AuthGuard('bearer') {
  constructor(
    private reflector: Reflector,
    private httpService: HttpService,
  ) {
    super();
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const bypassAuth = process.env.OAUTH2_BYPASS === 'true';

    if (bypassAuth) {
      request.user = {
        siteId: 'XPC',
        cicSiteId: 1001,
      };
      return true;
    }

    try {
      const accessToken = request.headers.authorization?.split(' ')[1];
      if (!accessToken) {
        throw new UnauthorizedException('No token provided');
      }

      const { data } = await firstValueFrom(
        this.httpService.post(`${process.env.OAUTH2_URL}/api/v1/clients/validate`, {
          access_token: accessToken,
        }),
      );

      request.user = {
        ...data,
        scope: data.scope.split(' '),
      };
      return true;
    } catch (error) {
      throw new UnauthorizedException();
    }
  }
}
