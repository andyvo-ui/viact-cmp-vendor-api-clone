import {
  IsString,
  IsOptional,
  IsNumber,
  IsNotEmpty,
  ValidateNested,
  IsEnum,
  IsBoolean,
  IsObject,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { AlertMessageDto } from 'src/common/dto/alert-message.dto';
import { AlertMetadataDto } from 'src/common/dto/alert-metadata.dto';
import { AlertLevel } from 'src/common/enums/alert-level.enum';

/**
 * DTO for pushing a single alert record
 * CIC 18.3HW-GD-003 Push alerts data
 */
export class PushAlertDto {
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
    example: 'ac0003a0456',
  })
  @IsString()
  @IsNotEmpty()
  deviceSn: string;

  @ApiProperty({
    description: 'Device Name',
    example: 'ADT33',
  })
  @IsString()
  @IsNotEmpty()
  deviceName: string;

  @ApiProperty({
    description: 'Push Time (ISO 8601)',
    example: '2025-01-05T05:15:37+08:00',
  })
  @IsString()
  @IsNotEmpty()
  pushTime: string;

  @ApiProperty({
    description: 'Unique Alert ID',
    example: '4304984343',
  })
  @IsString()
  @IsNotEmpty()
  alertId: string;

  @ApiProperty({
    description: 'Alert Level: 0-Notification, 1-Major, 2-Critical',
    example: AlertLevel.NOTIFICATION,
    enum: AlertLevel,
    enumName: 'AlertLevel',
  })
  @IsEnum(AlertLevel)
  alertLevel: AlertLevel;

  @ApiProperty({
    description: 'Alert Type',
    example: 'humidity',
  })
  @IsString()
  @IsNotEmpty()
  alertType: string;

  @ApiProperty({
    description: 'Alert Message in multiple languages. Supports any language code as key (e.g., en-HK, zh-HK, zh-CN, en-US, etc.)',
    type: AlertMessageDto,
    example: {
      'en-HK': 'Humidity Alert',
      'zh-HK': '濕度警報',
      'zh-CN': '湿度警报',
    },
  })
  @IsObject()
  @IsNotEmpty()
  alertMessage: AlertMessageDto;

  @ApiProperty({
    description: 'Alert Time (ISO 8601)',
    example: '2025-01-05T05:15:37+08:00',
  })
  @IsString()
  @IsNotEmpty()
  alertTime: string;

  @ApiProperty({
    description: 'Alert Number (measured value)',
    example: 296.0,
  })
  @IsNumber()
  alertNum: number;

  @ApiProperty({
    description: 'Alert Threshold - Upper Limit',
    example: 250.0,
    required: false,
  })
  @IsNumber()
  @IsOptional()
  thresholdMax?: number;

  @ApiProperty({
    description: 'Alert Threshold - Lower Limit',
    example: 50.0,
    required: false,
  })
  @IsNumber()
  @IsOptional()
  thresholdMin?: number;

  @ApiProperty({
    description: 'Worker ID',
    example: 'W1001',
    required: false,
  })
  @IsString()
  @IsOptional()
  workerId?: string;

  @ApiProperty({
    description: 'Bio Status',
    example: true,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  bioStatus?: boolean;

  @ApiProperty({
    description: 'SOS Flag',
    example: true,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  sosFlag?: boolean;

  @ApiProperty({
    description: 'Optional metadata (notifyRecipient)',
    type: AlertMetadataDto,
    required: false,
  })
  @ValidateNested()
  @Type(() => AlertMetadataDto)
  @IsOptional()
  metadata?: AlertMetadataDto;
}

