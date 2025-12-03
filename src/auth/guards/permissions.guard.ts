import { Injectable, CanActivate, ExecutionContext, HttpStatus } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSIONS_KEY } from '../../common/decorators/permissions.decorator';
import { IS_PUBLIC_KEY } from '../../common/decorators/public.decorator';
import { ApiException } from '../../common/exceptions/api.exception';
import { RESPONSE_CODES } from '../../common/constants/response-codes.constant';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(PERMISSIONS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredPermissions || requiredPermissions.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user || !user.permissions) {
      throw new ApiException(
        RESPONSE_CODES.INSUFFICIENT_PERMISSIONS,
        'Insufficient permissions',
        HttpStatus.FORBIDDEN,
      );
    }

    const hasPermission = requiredPermissions.every((permission) =>
      user.permissions.includes(permission),
    );

    if (!hasPermission) {
      throw new ApiException(
        RESPONSE_CODES.INSUFFICIENT_PERMISSIONS,
        `Required permissions: ${requiredPermissions.join(', ')}`,
        HttpStatus.FORBIDDEN,
      );
    }

    return true;
  }
}


