import { ApiProperty } from '@nestjs/swagger';

/**
 * Response DTO for Confined Space alert types list
 */
export class ConfinedSpaceAlertTypesResponseDto {
  @ApiProperty({
    description: 'Response code',
    example: 10000,
    type: Number,
  })
  code: number;

  @ApiProperty({
    description: 'Response message',
    example: 'success',
    type: String,
  })
  msg: string;

  @ApiProperty({
    description: 'List of unique alert types found in Confined Space alerts for the user\'s site',
    type: [String],
    example: ['1', '2', '3'],
  })
  data: string[];
}
