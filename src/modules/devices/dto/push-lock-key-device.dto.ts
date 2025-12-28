import { IsString, IsNotEmpty, IsOptional, IsNumber, IsInt, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { DevicePropertiesDto, AdditionalPropertiesDto } from './base-device-properties.dto';

/**
 * Extended device properties for lock-key
 */
export class LockKeyDevicePropertiesDto extends DevicePropertiesDto {
  @ApiProperty({
    description: 'Lock Type',
    example: 2,
  })
  @IsInt()
  lockType: number;

  @ApiProperty({
    description: 'Binding State: 1-Binding in progress, 2-Disabled, 3-Idle',
    example: 1,
  })
  @IsInt()
  blnState: number;

  @ApiProperty({
    description: 'Location Type: 1-GPS positioning, 2-Floor plan positioning',
    example: 1,
  })
  @IsInt()
  locationType: number;
}

/**
 * DTO for Lock Key device from SP vendor payload
 */
export class PushLockKeyDeviceDto {
  @ApiProperty({
    description: 'Category 4S Type Code',
    example: 'lock-key',
  })
  @IsString()
  @IsNotEmpty()
  category4S: string;

  @ApiProperty({
    description: 'Site ID',
    example: '1693279120646',
  })
  @IsString()
  @IsNotEmpty()
  siteId: string;

  @ApiPropertyOptional({
    description: 'CIC Site ID',
    example: 438493849,
  })
  @IsNumber()
  @IsOptional()
  cicSiteId?: number;

  @ApiProperty({
    description: 'Push timestamp (ISO 8601)',
    example: '2025-01-06T14:40:16+08:00',
  })
  @IsString()
  @IsNotEmpty()
  pushAt: string;

  @ApiProperty({
    description: 'Device properties',
    type: LockKeyDevicePropertiesDto,
  })
  @ValidateNested()
  @Type(() => LockKeyDevicePropertiesDto)
  deviceProperties: LockKeyDevicePropertiesDto;

  @ApiPropertyOptional({
    description: 'Additional properties',
    type: AdditionalPropertiesDto,
  })
  @ValidateNested()
  @Type(() => AdditionalPropertiesDto)
  @IsOptional()
  additionalProperties?: AdditionalPropertiesDto;
}

