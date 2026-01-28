import {
  IsString,
  IsOptional,
  IsNumber,
  IsNotEmpty,
  ValidateNested,
  IsInt,
  IsEnum,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { DeviceMetadataDto } from './device-metadata.dto';
import { LocationType } from '../enums/location-type.enum';

/**
 * DTO for upserting (insert or update) a confined space device
 * CIC 18.1HW-GD-001 Push devices data
 */
export class UpsertConfinedSpaceDeviceDto {
  @ApiProperty({
    description: 'Site ID - either siteId or cicSiteId is required',
    example: 'XPC-CMP',
    required: false,
  })
  @IsString()
  @IsOptional()
  siteId?: string;

  @ApiProperty({
    description: 'CIC Site ID - either siteId or cicSiteId is required',
    example: 1000000001,
    required: false,
  })
  @IsNumber()
  @IsOptional()
  cicSiteId?: number;

  @ApiProperty({
    description: 'Device Serial Number',
    example: 'FS8162402058',
  })
  @IsString()
  @IsNotEmpty()
  deviceSn: string;

  @ApiProperty({
    description: 'Device Name',
    example: 'CEP01',
  })
  @IsString()
  @IsNotEmpty()
  deviceName: string;

  @ApiProperty({
    description: 'Space Name',
    example: 'space 1',
    required: false,
  })
  @IsString()
  @IsOptional()
  spaceName?: string;

  @ApiProperty({
    description: 'Push Time (ISO 8601)',
    example: '2025-01-06T14:40:16+08:00',
  })
  @IsString()
  @IsNotEmpty()
  pushTime: string;

  @ApiProperty({
    description: 'Location Type: 1-GPS positioning, 2-Floor plan positioning',
    example: LocationType.GPS,
    enum: LocationType,
    enumName: 'LocationType',
  })
  @IsEnum(LocationType)
  locationType: LocationType;

  @ApiProperty({
    description: 'Optional metadata (locationUrl, planX, planY, longitude, latitude)',
    type: DeviceMetadataDto,
    required: false,
  })
  @ValidateNested()
  @Type(() => DeviceMetadataDto)
  @IsOptional()
  metadata?: DeviceMetadataDto;
}

