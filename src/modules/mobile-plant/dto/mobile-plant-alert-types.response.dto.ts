import { ApiProperty } from '@nestjs/swagger';

/**
 * Response DTO for Mobile Plant alert types list
 */
export class MobilePlantAlertTypesResponseDto {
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
    description: 'List of unique alert types found in Mobile Plant alerts for the user\'s site',
    type: [String],
    example: ['smoking-behaviour', 'ppe-violation', 'speeding'],
  })
  data: string[];
}
