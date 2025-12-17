import { IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * DTO for measurement metadata
 */
export class MeasurementMetadataDto {
  @ApiProperty({
    description: 'Coordinate system (WGS-84/ HK1980)',
    example: 'WGS-84',
    required: false,
  })
  @IsString()
  @IsOptional()
  coordinateSystem?: string;

  @ApiProperty({
    description: "Worker's region ID",
    example: 'ZONE-001',
    required: false,
  })
  @IsString()
  @IsOptional()
  zoneId?: string;
}

