import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { firstValueFrom } from 'rxjs';
import { HttpService } from '@nestjs/axios';

@Injectable()
export class UmsAuthGuard implements CanActivate {
  constructor(private httpService: HttpService) {}
  async canActivate(context: ExecutionContext): Promise<boolean | any> {
    const request = context.switchToHttp().getRequest();
    const token = request.headers['authorization']?.split('Bearer ')?.[1];
    const projectId = request.headers['x_project_id_x'];

    if (!token) {
      return false;
    }

    try {
      const { data } = await firstValueFrom(
        this.httpService.post(
          `${process.env.CMP_UMS_URL}/api/v1/token/cognito/introspect`,
          {
            token,
            project_id: projectId,
          },
          {
            headers: {
              'Content-Type': 'application/json',
            },
          },
        ),
      );
      request.user = data;
      // TODO: remove this when UMS updated to return siteId and cicSiteId
      request.user.siteId = 'CIC_SP1';
      request.user.cicSiteId = 1;

      return data;
    } catch (err) {
      if (err.isAxiosError && err.response?.status === 403) {
        throw new ForbiddenException(err.response?.data?.message);
      }
      throw new UnauthorizedException('');
    }
  }
}
