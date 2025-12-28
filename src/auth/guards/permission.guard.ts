import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ICompany } from 'src/database/models/company.model';

export interface UserPermission {
  resource: string;
  action: string;
}

export const META_PERMISSIONS = Symbol.for('__permissions__');

export type AuthUser = {
  sub: string;
  username: string;
  email: string;
  company?: ICompany;
  company_code?: string;
  siteId?: string;
  cicSiteId?: number;
  role?: string;
  org_id?: number;
  org_role?: string;
  locale?: string;
  isCognitoUser?: boolean;
  isKeycloakUser?: boolean;
  permissions?: { resource: string; actions: string[] }[];
};

@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(private readonly _reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user: AuthUser = request.user;

    if (!user) {
      return false;
    }

    const permissions: UserPermission[] = this._reflector.get<UserPermission[]>(
      META_PERMISSIONS,
      context.getHandler(),
    );

    if (!permissions || permissions.length === 0) {
      return true;
    }

    const permisisonChecks: UserPermission[] = user.permissions?.reduce(
      (pre, curr) => [
        ...pre,
        ...(curr.actions?.map((a) => ({
          resource: curr.resource,
          action: a,
        })) ?? []),
      ],
      [],
    );

    return (
      permisisonChecks.find((p1) =>
        permissions.find((p2) => p1.resource === p2.resource && p1.action === p2.action),
      ) !== null
    );
  }
}
