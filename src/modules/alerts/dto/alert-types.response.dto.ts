import { ApiProperty } from '@nestjs/swagger';

/**
 * Response DTO for GET alert-types endpoint (unified alerts filter options)
 */
export class AlertTypesResponseDto {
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
    description: 'List of distinct alert types available for the user\'s site (for UI filter)',
    type: [String],
    example: ['abnormal-body-temperature', 'helmet-off', 'ppe-violation'],
  })
  data: string[];
}
