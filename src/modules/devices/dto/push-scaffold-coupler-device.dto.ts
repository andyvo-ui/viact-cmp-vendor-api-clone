import { IsString, IsNotEmpty, IsOptional, IsNumber, IsInt, IsIn, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { DevicePropertiesDto, AdditionalPropertiesDto } from './base-device-properties.dto';

/**
 * Extended device properties for scaffold-coupler
 */
export class ScaffoldCouplerDevicePropertiesDto {
  @ApiProperty({
    description: 'Device Serial Number',
    example: 'SN-8655078237',
  })
  @IsString()
  @IsNotEmpty()
  deviceSn: string;

  @ApiProperty({
    description: 'Device Name',
    example: 'scaffold-coupler 001',
  })
  @IsString()
  @IsNotEmpty()
  deviceName: string;

  @ApiProperty({
    description: 'Expiration Time (ISO 8601)',
    example: '2025-01-06T14:40:16+08:00',
  })
  @IsString()
  @IsNotEmpty()
  expirationTime: string;

  @ApiProperty({
    description: 'Device Type: 1-binary, 2-qizai, 3-drawcord',
    example: 1,
  })
  @IsInt()
  @IsIn([1, 2, 3])
  deviceType: number;

  @ApiProperty({
    description: 'Device orientation (east, south, west, north)',
    example: 'south',
  })
  @IsString()
  @IsNotEmpty()
  direction: string;
}

/**
 * DTO for Scaffold Coupler device from SP vendor payload
 */
export class PushScaffoldCouplerDeviceDto {
  @ApiProperty({
    description: 'Category 4S Type Code',
    example: 'scaffold-coupler',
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
    type: ScaffoldCouplerDevicePropertiesDto,
  })
  @ValidateNested()
  @Type(() => ScaffoldCouplerDevicePropertiesDto)
  deviceProperties: ScaffoldCouplerDevicePropertiesDto;

  @ApiPropertyOptional({
    description: 'Additional properties',
    type: AdditionalPropertiesDto,
  })
  @ValidateNested()
  @Type(() => AdditionalPropertiesDto)
  @IsOptional()
  additionalProperties?: AdditionalPropertiesDto;
}

