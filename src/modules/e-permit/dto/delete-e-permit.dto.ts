import { IsArray, IsString, IsNotEmpty, ArrayMinSize } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * DTO for deleting e-permits
 * 20.2SW-PTW-002 Delete E-Permit data
 */
export class DeleteEPermitDto {
  @ApiProperty({
    description: 'List of E-Permit IDs to delete',
    example: ['8403438443', '8403438444', 'PTW-2025-001'],
    type: [String],
  })
  @IsArray()
  @ArrayMinSize(1, { message: 'At least one epermitId must be provided' })
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  epermitIds: string[];
}

