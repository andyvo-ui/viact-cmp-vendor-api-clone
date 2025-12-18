import { IsString, IsOptional, IsNumber, ValidateIf } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * DTO for confined space device metadata
 */
export class DeviceMetadataDto {
  @ApiProperty({
    description: 'Floor plan URL',
    example: 'https://example.com/floorplan.jpeg',
    required: false,
  })
  @IsString()
  @IsOptional()
  locationUrl?: string;

  @ApiProperty({
    description: 'Floor plan X-axis coordinate',
    example: '15',
    required: false,
  })
  @IsString()
  @IsOptional()
  @ValidateIf((object, value) => object.locationType === 2)
  planX?: string;

  @ApiProperty({
    description: 'Floor plan Y-axis coordinate',
    example: '30',
    required: false,
  })
  @IsString()
  @IsOptional()
  @ValidateIf((object, value) => object.locationType === 2)
  planY?: string;

  @ApiProperty({
    description: 'Longitude',
    example: '114.17722',
    required: false,
  })
  @IsNumber()
  @IsOptional()
  @ValidateIf((object, value) => object.locationType === 1)
  longitude?: number;

  @ApiProperty({
    description: 'Floor plan Y-axis coordinate',
    example: '30',
    required: false,
  })
  @IsNumber()
  @IsOptional()
  @ValidateIf((object, value) => object.locationType === 1)
  latitude?: number;
}
