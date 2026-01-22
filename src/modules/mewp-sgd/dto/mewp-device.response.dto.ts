import { ApiProperty } from '@nestjs/swagger';
import { MewpDeviceMetadataDto } from './mewp-device-metadata.dto';

export class MewpDeviceResponseDto {
  @ApiProperty({ description: 'Site ID' })
  siteId: string;

  @ApiProperty({ description: 'CIC Site ID', required: false })
  cicSiteId?: number;

  @ApiProperty({ description: 'Device Serial Number' })
  deviceSn: string;

  @ApiProperty({ description: 'Device Name' })
  deviceName: string;

  @ApiProperty({ description: 'Last Push Time' })
  pushTime: Date;

  @ApiProperty({ description: 'Metadata', type: MewpDeviceMetadataDto, required: false })
  metadata?: MewpDeviceMetadataDto;

  @ApiProperty({ description: 'Created At' })
  createdAt: Date;

  @ApiProperty({ description: 'Updated At' })
  updatedAt: Date;
}
