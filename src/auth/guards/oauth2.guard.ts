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

    try {
      // validate token from Oauth2 service
      const request = context.switchToHttp().getRequest();
      const access_token = request.headers.authorization?.split(' ')[1];
      if (!access_token) {
        throw new UnauthorizedException('No token provided');
      }

      const { data } = await firstValueFrom(
        this.httpService.post(`${process.env.OAUTH2_URL}/api/v1/clients/validate`, {
          access_token,
        }),
      );

      request.user = {
        ...data,
        siteId: 'XPC',
        cicSiteId: 1000000001,
        scope: data.scope.split(' '),
      };
      return true;
    } catch (error) {
      throw new UnauthorizedException();
    }
  }
}
