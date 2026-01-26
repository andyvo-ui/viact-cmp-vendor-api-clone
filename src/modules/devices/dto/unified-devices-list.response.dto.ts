import { ApiProperty } from '@nestjs/swagger';
import { UnifiedDeviceResponseDto } from './unified-device.response.dto';

/**
 * Pagination data structure for Unified devices list
 */
export class UnifiedDevicesListDataDto {
  @ApiProperty({
    description: 'List of Unified devices',
    type: [UnifiedDeviceResponseDto],
  })
  data: UnifiedDeviceResponseDto[];

  @ApiProperty({
    description: 'Total number of devices',
    example: 50,
  })
  total: number;

  @ApiProperty({
    description: 'Current page number',
    example: 1,
  })
  page: number;

  @ApiProperty({
    description: 'Number of items per page',
    example: 20,
  })
  pageSize: number;

  @ApiProperty({
    description: 'Total number of pages',
    example: 3,
  })
  totalPages: number;
}

/**
 * Full response DTO for Unified devices list endpoint
 */
export class UnifiedDevicesListResponseDto {
  @ApiProperty({
    description: 'Response code',
    example: 10000,
  })
  code: number;

  @ApiProperty({
    description: 'Response message',
    example: 'success',
  })
  msg: string;

  @ApiProperty({
    description: 'Response data containing paginated devices list',
    type: UnifiedDevicesListDataDto,
  })
  data: UnifiedDevicesListDataDto;
}
