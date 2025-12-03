import { HttpException, HttpStatus } from '@nestjs/common';
import { RESPONSE_CODES, RESPONSE_MESSAGES } from '../constants/response-codes.constant';

export class ApiException extends HttpException {
  constructor(
    code: number = RESPONSE_CODES.GENERAL_ERROR,
    message?: string,
    httpStatus: HttpStatus = HttpStatus.BAD_REQUEST,
  ) {
    const msg = message || RESPONSE_MESSAGES[code] || 'error';
    super({ code, msg }, httpStatus);
  }
}


