import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  ValidateNested,
  ValidateIf,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { MewpDeviceMetadataDto } from './mewp-device-metadata.dto';

/**
 * DTO for pushing a single MEWP device data
 */
export class PushMewpDeviceDto {
  @ApiProperty({
    description: 'Site ID',
    example: '1693279120646',
    required: true,
  })
  @IsString()
  @IsNotEmpty()
  @ValidateIf((o) => !o.cicSiteId)
  siteId?: string;

  @ApiPropertyOptional({
    description: 'CIC Site ID',
    example: 438493849,
  })
  @IsNumber()
  @IsOptional()
  @ValidateIf((o) => !o.siteId)
  cicSiteId?: number;

  @ApiProperty({
    description: 'Device SN',
    example: 'SN-8655078237',
  })
  @IsString()
  @IsNotEmpty()
  deviceSn: string;

  @ApiProperty({
    description: 'Device Name',
    example: 'watch 001',
  })
  @IsString()
  @IsNotEmpty()
  deviceName: string;

  @ApiProperty({
    description: 'Push Time (ISO 8601)',
    example: '2025-01-06T14:40:16+08:00',
  })
  @IsString()
  @IsNotEmpty()
  pushTime: string;

  @ApiPropertyOptional({
    description: 'Optional metadata',
    type: MewpDeviceMetadataDto,
  })
  @ValidateNested()
  @Type(() => MewpDeviceMetadataDto)
  @IsOptional()
  metadata?: MewpDeviceMetadataDto;
}
