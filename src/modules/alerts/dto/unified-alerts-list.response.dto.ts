import { ApiProperty } from '@nestjs/swagger';
import { UnifiedAlertResponseDto } from './unified-alert.response.dto';

/**
 * Pagination data structure for Unified alerts list
 */
export class UnifiedAlertsListDataDto {
  @ApiProperty({
    description: 'List of Unified alerts',
    type: [UnifiedAlertResponseDto],
  })
  data: UnifiedAlertResponseDto[];

  @ApiProperty({
    description: 'Total number of alerts',
    example: 100,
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
    example: 5,
  })
  totalPages: number;
}

/**
 * Full response DTO for Unified alerts list endpoint
 */
export class UnifiedAlertsListResponseDto {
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
    description: 'Response data containing paginated alerts list',
    type: UnifiedAlertsListDataDto,
  })
  data: UnifiedAlertsListDataDto;
}
