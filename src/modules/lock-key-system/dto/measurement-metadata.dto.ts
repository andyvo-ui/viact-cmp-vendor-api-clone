import { IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * DTO for lock & key measurement metadata
 */
export class MeasurementMetadataDto {
  @ApiProperty({
    description: 'Operator name - required when type is event',
    example: 'jack',
    required: false,
  })
  @IsString()
  @IsOptional()
  operatorName?: string;
}

