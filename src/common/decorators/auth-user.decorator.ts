import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';

/**
 * Decorator to extract authenticated user from request
 * Usage: @AuthUser() user: AuthUserType
 */
export const AuthUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): AuthUserType => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);

