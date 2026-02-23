import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';
import { RESPONSE_CODES, RESPONSE_MESSAGES } from '../constants/response-codes.constant';
import * as Sentry from '@sentry/node';

function isPayloadTooLargeError(exception: unknown): boolean {
  if (exception instanceof Error && 'status' in exception) {
    return (exception as Error & { status: number }).status === HttpStatus.PAYLOAD_TOO_LARGE;
  }
  if (typeof exception === 'object' && exception !== null && 'type' in exception) {
    return (exception as { type: string }).type === 'entity.too.large';
  }
  return false;
}

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let code = RESPONSE_CODES.INTERNAL_SERVER_ERROR;
    let msg = RESPONSE_MESSAGES[RESPONSE_CODES.INTERNAL_SERVER_ERROR];

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'object' && 'code' in exceptionResponse) {
        code = (exceptionResponse as any).code;
        msg = (exceptionResponse as any).msg;
      } else if (typeof exceptionResponse === 'string') {
        msg = exceptionResponse;
      } else if (typeof exceptionResponse === 'object' && 'message' in exceptionResponse) {
        const message = (exceptionResponse as any).message;
        msg = Array.isArray(message) ? message.join(', ') : message;
        code = RESPONSE_CODES.INVALID_PARAMETERS;
      }
    } else if (isPayloadTooLargeError(exception)) {
      status = HttpStatus.PAYLOAD_TOO_LARGE;
      code = RESPONSE_CODES.PAYLOAD_TOO_LARGE;
      msg = RESPONSE_MESSAGES[RESPONSE_CODES.PAYLOAD_TOO_LARGE];
    } else if (exception instanceof Error) {
      msg = exception.message;
    }

    // Log error
    this.logger.error(
      `${request.method} ${request.url} - Status: ${status} - Code: ${code} - Message: ${msg}`,
      exception instanceof Error ? exception.stack : '',
    );

    // Send to Sentry for non-client errors
    if (status >= 500) {
      Sentry.captureException(exception);
    }

    response.status(status).json({
      code,
      msg,
    });
  }
}


