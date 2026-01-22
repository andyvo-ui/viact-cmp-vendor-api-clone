import { ApiProperty } from '@nestjs/swagger';
import { AlertMessageDto } from 'src/common/dto/alert-message.dto';
import { MewpAlertMetadataDto } from './mewp-alert-metadata.dto';

export class MewpAlertResponseDto {
  @ApiProperty({ description: 'Site ID' })
  siteId: string;

  @ApiProperty({ description: 'CIC Site ID', required: false })
  cicSiteId?: number;

  @ApiProperty({ description: 'Device Serial Number' })
  deviceSn: string;

  @ApiProperty({ description: 'Alert ID' })
  alertId: string;

  @ApiProperty({ description: 'Alert Level' })
  alertLevel: number;

  @ApiProperty({ description: 'Alert Time' })
  alertTime: Date;

  @ApiProperty({ description: 'Alert Type' })
  alertType: string;

  @ApiProperty({ description: 'Alert Message', type: AlertMessageDto })
  alertMessage: AlertMessageDto;

  @ApiProperty({ description: 'Metadata', type: MewpAlertMetadataDto, required: false })
  metadata?: MewpAlertMetadataDto;

  @ApiProperty({ description: 'Alert Status' })
  alertStatus: number;

  @ApiProperty({ description: 'Handle Time', required: false })
  handleTime?: Date;

  @ApiProperty({ description: 'Created At' })
  createdAt: Date;

  @ApiProperty({ description: 'Updated At' })
  updatedAt: Date;
}
