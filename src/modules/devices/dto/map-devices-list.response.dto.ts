import { ApiProperty } from '@nestjs/swagger';
import { MapDeviceDto } from './map-device.dto';

/**
 * Standard CMP API wrapper for 3D map devices endpoint.
 *
 * Follows the existing pattern:
 * {
 *   code: 10000,
 *   msg: 'success',
 *   data: MapDeviceDto[]
 * }
 */
export class MapDevicesListResponseDto {
  @ApiProperty({
    description: 'Response code',
    example: 10000,
  })
  code: number;

  @ApiProperty({
    description: 'Response message',
    example: 'success',
  })
  msg: string;

  @ApiProperty({
    description: 'Flat list of devices for the current site',
    type: [MapDeviceDto],
  })
  data: MapDeviceDto[];
}

