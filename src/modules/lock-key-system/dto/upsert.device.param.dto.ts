import {
  IsString,
  IsOptional,
  IsNumber,
  IsNotEmpty,
  ValidateNested,
  IsEnum,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { DeviceMetadataDto } from './device-metadata.dto';
import { LocationType } from '../enums/location-type.enum';
import { LockType } from '../enums/lock-type.enum';
import { LockState } from '../enums/lock-state.enum';

/**
 * DTO for upserting (insert or update) a lock & key device
 * CIC 19.1HW-ELK-001 Push devices data
 */
export class UpsertDeviceDto {
  @ApiProperty({
    description: 'Site ID - either siteId or cicSiteId is required',
    example: 'ORG-VIACT-001',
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
    example: '791405004873',
  })
  @IsString()
  @IsNotEmpty()
  deviceSn: string;

  @ApiProperty({
    description: 'Device Name',
    example: 'lock001',
  })
  @IsString()
  @IsNotEmpty()
  deviceName: string;

  @ApiProperty({
    description: 'Lock Type',
    example: LockType.BLUETOOTH_LOCK,
    enum: LockType,
    enumName: 'LockType',
  })
  @IsEnum(LockType)
  lockType: LockType;

  @ApiProperty({
    description: 'Device State: 1-Binding in progress, 2-Disabled, 3-Idle',
    example: LockState.BINDING,
    enum: LockState,
    enumName: 'LockState',
  })
  @IsEnum(LockState)
  blnState: LockState;

  @ApiProperty({
    description: 'Location Type: 1-GPS positioning, 2-Floor plan positioning',
    example: LocationType.GPS,
    enum: LocationType,
    enumName: 'LocationType',
  })
  @IsEnum(LocationType)
  locationType: LocationType;

  @ApiProperty({
    description: 'Optional metadata (locationUrl, planX, planY, locationDesc)',
    type: DeviceMetadataDto,
    required: false,
  })
  @ValidateNested()
  @Type(() => DeviceMetadataDto)
  @IsOptional()
  metadata?: DeviceMetadataDto;
}

