import { ApiProperty } from '@nestjs/swagger';

/**
 * Response DTO for Tower Crane machine types list
 */
export class TowerCraneMachineTypesResponseDto {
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
    description: 'List of unique machine types found in Tower Crane devices for the user\'s site',
    type: [String],
    example: ['182', 'Hammerhead', 'Excavator'],
  })
  data: string[];
}
