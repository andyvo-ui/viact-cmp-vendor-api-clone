import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';

export class MapDeviceCoordinatesDto {
  @ApiProperty({
    description: 'Longitude in decimal degrees',
    example: 114.123456,
  })
  @IsNumber()
  longitude: number;

  @ApiProperty({
    description: 'Latitude in decimal degrees',
    example: 22.123456,
  })
  @IsNumber()
  latitude: number;
}

export class MapDevicePlanPositionDto {
  @ApiProperty({
    description: 'X coordinate on site floor plan',
    example: 15,
  })
  @IsNumber()
  x: number;

  @ApiProperty({
    description: 'Y coordinate on site floor plan',
    example: 30,
  })
  @IsNumber()
  y: number;
}

/**
 * Normalized location information for CMP 3D map devices.
 */
export class MapDeviceLocationDto {
  @ApiProperty({
    description: 'Site ID of the device',
    example: 'SITE-001',
  })
  @IsString()
  siteId: string;

  @ApiPropertyOptional({
    description: 'Human-readable site name (if available)',
    example: 'Site A',
  })
  @IsOptional()
  @IsString()
  siteName?: string;

  @ApiPropertyOptional({
    description: 'GPS coordinates of the device',
    type: MapDeviceCoordinatesDto,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => MapDeviceCoordinatesDto)
  coordinates?: MapDeviceCoordinatesDto;

  @ApiPropertyOptional({
    description: 'Floor-plan coordinates of the device',
    type: MapDevicePlanPositionDto,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => MapDevicePlanPositionDto)
  planPosition?: MapDevicePlanPositionDto;

  @ApiPropertyOptional({
    description: 'Logical zone identifier within the site',
    example: 'Z1',
  })
  @IsOptional()
  @IsString()
  zoneId?: string;

  @ApiPropertyOptional({
    description: 'Human-readable zone name or description',
    example: 'Zone 1',
  })
  @IsOptional()
  @IsString()
  zoneName?: string;
}

