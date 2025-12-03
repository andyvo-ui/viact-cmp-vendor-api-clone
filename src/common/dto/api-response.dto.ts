import { ApiProperty } from '@nestjs/swagger';

export class ApiErrorResponseDto {
  @ApiProperty({ example: 10002, description: 'Error code' })
  code: number;

  @ApiProperty({ example: 'missing parameters: siteId', description: 'Error message' })
  msg: string;
}

export class ApiSuccessResponseDto {
  @ApiProperty({ example: 10000, description: 'Success code' })
  code: number;

  @ApiProperty({ example: 'success', description: 'Success message' })
  msg: string;
}

export class ApiDataResponseDto<T> {
  @ApiProperty({ example: 10000, description: 'Success code' })
  code: number;

  @ApiProperty({ example: 'success', description: 'Success message' })
  msg: string;

  @ApiProperty({ description: 'Response data' })
  data?: T;
}


