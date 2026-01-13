import { ApiProperty } from '@nestjs/swagger';

/**
 * Response DTO for Tower Crane alert types list
 */
export class TowerCraneAlertTypesResponseDto {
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
    description: 'List of unique alert types found in Tower Crane alerts for the user\'s site',
    type: [String],
    example: ['people-in-lifting-range', 'overload', 'collision-warning'],
  })
  data: string[];
}
