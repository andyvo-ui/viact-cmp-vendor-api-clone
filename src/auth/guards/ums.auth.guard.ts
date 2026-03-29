import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { firstValueFrom } from 'rxjs';
import { HttpService } from '@nestjs/axios';
import { Company } from 'src/database/models/company.model';

@Injectable()
export class UmsAuthGuard implements CanActivate {
  private readonly logger = new Logger(UmsAuthGuard.name);

  constructor(private httpService: HttpService) { }
  async canActivate(context: ExecutionContext): Promise<boolean | any> {
    const request = context.switchToHttp().getRequest();
    const token = request.headers['authorization']?.split('Bearer ')?.[1];
    const projectId = request.headers['x_project_id_x'];

    if (!token) {
      return false;
    }

    const introspectUrl = `${process.env.CMP_UMS_URL}/api/v1/token/cognito/introspect`;
    this.logger.log(`[UmsAuthGuard] Calling introspect: ${introspectUrl} | project_id=${projectId}`);

    try {
      const { data } = await firstValueFrom(
        this.httpService.post(
          introspectUrl,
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
      this.logger.log(`[UmsAuthGuard] Introspect OK | user=${data?.email} role=${data?.role}`);
      request.user = data;
      // TODO: remove this when UMS updated to return siteId and cicSiteId
      const company = projectId
        ? await Company.findOne({ where: { siteId: projectId } })
        : null;
      request.user.siteId = company?.siteId ?? projectId ?? data?.company_code;
      request.user.cicSiteId = company?.cicSiteId;

      return data;
    } catch (err) {
      this.logger.error(`[UmsAuthGuard] Introspect FAILED | status=${err.response?.status} | body=${JSON.stringify(err.response?.data)} | message=${err.message}`);
      if (err.isAxiosError && err.response?.status === 403) {
        throw new ForbiddenException(err.response?.data?.message);
      }
      throw new UnauthorizedException('');
    }
  }
}
