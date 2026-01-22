import { ApiProperty } from '@nestjs/swagger';

export class PaginationDataResponseDto<T> {
  @ApiProperty({ description: 'Items' })
  data: T[];

  @ApiProperty({ description: 'Total items' })
  total: number;

  @ApiProperty({ description: 'Page number' })
  page: number;

  @ApiProperty({ description: 'Limit' })
  limit: number;

  @ApiProperty({ description: 'Total pages' })
  totalPages: number;
}

export class PaginationResponseDto<T> {
  @ApiProperty({ description: 'Success code' })
  code: number;

  @ApiProperty({ description: 'Success message' })
  msg: string;

  @ApiProperty({ description: 'Response data' })
  data: PaginationDataResponseDto<T>;
}

