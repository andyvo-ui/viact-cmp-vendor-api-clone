import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsOptional, IsString, ValidateNested } from 'class-validator';
import { MapDeviceLocationDto } from './map-device-location.dto';

/**
 * Normalized device payload for CMP 3D map endpoint.
 *
 * Only contains fields required by the map UI:
 * - id: internal numeric ID (returned as string)
 * - name: human-readable device name
 * - category4S: raw category4S type code
 * - siteId: device site
 * - location: unified location information
 * - deviceSn: serial number for debugging / tooltip
 * - onlineStatus: raw status string from DB
 */
export class MapDeviceDto {
  @ApiProperty({
    description: 'Device ID (stringified internal ID)',
    example: '1',
  })
  @IsString()
  id: string;

  @ApiProperty({
    description: 'Device name',
    example: 'Tower Crane 001',
  })
  @IsString()
  name: string;

  @ApiProperty({
    description: 'Category 4S type code (from payload / DB)',
    example: 'tower-crane',
  })
  @IsString()
  category4S: string;

  @ApiProperty({
    description: 'Site ID of the device',
    example: 'SITE-001',
  })
  @IsString()
  siteId: string;

  @ApiProperty({
    description: 'Normalized location information for the device',
    type: MapDeviceLocationDto,
  })
  @ValidateNested()
  @Type(() => MapDeviceLocationDto)
  location: MapDeviceLocationDto;

  @ApiPropertyOptional({
    description: 'Device serial number',
    example: 'TC-SN-001',
  })
  @IsOptional()
  @IsString()
  deviceSn?: string;

  @ApiPropertyOptional({
    description:
      'Raw onlineStatus value from DB (for example: "true", "false", "idle"). No normalization is applied.',
    example: 'true',
  })
  @IsOptional()
  @IsString()
  onlineStatus?: string;
}

