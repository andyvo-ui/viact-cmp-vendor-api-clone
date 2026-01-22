import { ApiProperty } from '@nestjs/swagger';

/**
 * Response DTO for MEWP alert types list
 */
export class MewpAlertTypesResponseDto {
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
    description: 'List of unique alert types found in MEWP alerts for the user\'s site',
    type: [String],
    example: ['type1', 'type2', 'type3'],
  })
  data: string[];
}
