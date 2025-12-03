import { Injectable, CanActivate, ExecutionContext, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiException } from '../exceptions/api.exception';
import { RESPONSE_CODES } from '../constants/response-codes.constant';

@Injectable()
export class PayloadSizeGuard implements CanActivate {
  private readonly maxPayloadSize: number;

  constructor(private configService: ConfigService) {
    this.maxPayloadSize = this.configService.get<number>('MAX_PAYLOAD_SIZE', 10485760); // 10MB default
  }

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const contentLength = request.headers['content-length'];

    if (contentLength && parseInt(contentLength, 10) > this.maxPayloadSize) {
      throw new ApiException(
        RESPONSE_CODES.PAYLOAD_TOO_LARGE,
        `Maximum allowed payload size: ${this.maxPayloadSize} bytes per request`,
        HttpStatus.PAYLOAD_TOO_LARGE,
      );
    }

    return true;
  }
}


