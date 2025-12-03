import { ExceptionFilter, Catch, ArgumentsHost, HttpStatus } from '@nestjs/common';
import { ThrottlerException } from '@nestjs/throttler';
import { Response } from 'express';
import { RESPONSE_CODES } from '../constants/response-codes.constant';

@Catch(ThrottlerException)
export class ThrottlerExceptionFilter implements ExceptionFilter {
  catch(exception: ThrottlerException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    const resetTime = Math.floor(Date.now() / 1000) + 100; // 100 seconds from now

    response
      .status(HttpStatus.TOO_MANY_REQUESTS)
      .header('Retry-After', '100')
      .header('x-ratelimit-limit', '500')
      .header('x-ratelimit-remaining', '0')
      .header('x-ratelimit-reset', resetTime.toString())
      .json({
        code: RESPONSE_CODES.RATE_LIMIT_EXCEEDED,
        msg: 'rate limit exceeded',
      });
  }
}


