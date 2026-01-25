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
import { UnifiedDeviceMetadataDto } from './unified-device-metadata.dto';

/**
 * DTO for pushing a single Unified device data (category4S: "others")
 */
export class PushUnifiedDeviceDto {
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
    type: Number,
  })
  @IsNumber()
  @IsOptional()
  @ValidateIf((o) => !o.siteId)
  cicSiteId?: number;

  @ApiProperty({
    description: 'Device Serial Number',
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
    type: UnifiedDeviceMetadataDto,
  })
  @ValidateNested()
  @Type(() => UnifiedDeviceMetadataDto)
  @IsOptional()
  metadata?: UnifiedDeviceMetadataDto;
}
