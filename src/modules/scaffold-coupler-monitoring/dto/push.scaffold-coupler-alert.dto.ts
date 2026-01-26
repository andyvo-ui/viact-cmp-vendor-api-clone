import {
  IsString,
  IsOptional,
  IsNumber,
  IsNotEmpty,
  ValidateNested,
  IsEnum,
  IsObject,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { AlertMessageDto } from 'src/common/dto/alert-message.dto';
import { AlertMetadataDto } from 'src/common/dto/alert-metadata.dto';
import { AlertLevel } from 'src/common/enums/alert-level.enum';

/**
 * DTO for pushing a single Scaffold Coupler alert record
 * 23.3HW-SCF-003 Push alerts data
 */
export class PushScaffoldCouplerAlertDto {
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
    example: 'SCF-0001',
  })
  @IsString()
  @IsNotEmpty()
  deviceSn: string;

  @ApiProperty({
    description: 'Push Time (ISO 8601)',
    example: '2025-01-10T15:41:43+08:00',
  })
  @IsString()
  @IsNotEmpty()
  pushTime: string;

  @ApiProperty({
    description: 'Unique Alert ID',
    example: 'SCF-ALERT-0001',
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
    description: 'Alert Time (ISO 8601)',
    example: '2025-01-10T15:41:43+08:00',
  })
  @IsString()
  @IsNotEmpty()
  alertTime: string;

  @ApiProperty({
    description: 'Alert Type (Scaffold Coupler specific taxonomy)',
    example: '1',
  })
  @IsString()
  @IsNotEmpty()
  alertType: string;

  @ApiProperty({
    description: 'Alert Message in multiple languages. Supports any language code as key (e.g., en-HK, zh-HK, zh-CN, en-US, etc.)',
    type: AlertMessageDto,
    example: {
      'en-HK': 'Alert detected',
      'zh-HK': '偵測到警報',
      'zh-CN': '检测到警报',
    },
  })
  @IsObject()
  @IsNotEmpty()
  alertMessage: AlertMessageDto;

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


