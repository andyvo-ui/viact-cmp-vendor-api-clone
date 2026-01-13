import { ApiProperty } from '@nestjs/swagger';

/**
 * Response DTO for Mobile Plant machine types list
 */
export class MobilePlantMachineTypesResponseDto {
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
    description: 'List of unique machine types found in Mobile Plant devices for the user\'s site',
    type: [String],
    example: ['1', '5', 'Excavator'],
  })
  data: string[];
}
