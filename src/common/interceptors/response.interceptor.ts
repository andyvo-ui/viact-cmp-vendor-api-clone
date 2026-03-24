import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  HttpStatus,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { RESPONSE_CODES, RESPONSE_MESSAGES } from '../constants/response-codes.constant';
import { RAW_RESPONSE_KEY } from '../decorators/raw-response.decorator';

@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  constructor(private readonly reflector: Reflector) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const isRaw = this.reflector.getAllAndOverride<boolean>(RAW_RESPONSE_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isRaw) {
      return next.handle();
    }

    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();
    const method = request.method;

    return next.handle().pipe(
      map((data) => {
        // Normalize success status code for write methods
        if (
          ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method) &&
          response.statusCode >= HttpStatus.CREATED
        ) {
          response.status(HttpStatus.OK);
        }

        // If response already has code and msg, return as is (after status normalization)
        if (data && typeof data === 'object' && 'code' in data && 'msg' in data) {
          return data;
        }

        // For POST, PUT, PATCH, DELETE methods, return success format
        if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
          return {
            code: RESPONSE_CODES.SUCCESS,
            msg: RESPONSE_MESSAGES[RESPONSE_CODES.SUCCESS],
            ...(data && Object.keys(data).length > 0 ? { data } : {}),
          };
        }

        // For GET methods, return data with success format
        return {
          code: RESPONSE_CODES.SUCCESS,
          msg: RESPONSE_MESSAGES[RESPONSE_CODES.SUCCESS],
          ...(data !== undefined && data !== null ? { data } : {}),
        };
      }),
    );
  }
}


