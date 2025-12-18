import { IsString, IsOptional, IsNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * DTO for lock & key device metadata
 */
export class DeviceMetadataDto {
  @ApiProperty({
    description: 'Floor plan URL',
    example: 'https://xxxx.jpeg',
    required: false,
  })
  @IsString()
  @IsOptional()
  locationUrl?: string;

  @ApiProperty({
    description: 'Floor plan X-axis coordinate - Required when locationType is 2 (Floor Plan)',
    example: '15',
    required: false,
  })
  @IsString()
  @IsOptional()
  planX?: string;

  @ApiProperty({
    description: 'Floor plan Y-axis coordinate - Required when locationType is 2 (Floor Plan)',
    example: '30',
    required: false,
  })
  @IsString()
  @IsOptional()
  planY?: string;

  @ApiProperty({
    description: 'Longitude - Required when locationType is 1 (GPS)',
    example: 114.17722,
    required: false,
  })
  @IsNumber()
  @IsOptional()
  longitude?: number;

  @ApiProperty({
    description: 'Latitude - Required when locationType is 1 (GPS)',
    example: 22.31918,
    required: false,
  })
  @IsNumber()
  @IsOptional()
  latitude?: number;

  @ApiProperty({
    description: 'Location description',
    example: 'xxx block 2',
    required: false,
  })
  @IsString()
  @IsOptional()
  locationDesc?: string;
}

