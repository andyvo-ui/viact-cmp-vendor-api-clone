import { IsString, IsOptional, IsNotEmpty, ValidateNested, IsEnum, IsObject } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { AlertMessageDto } from 'src/common/dto/alert-message.dto';
import { AlertMetadataDto } from 'src/common/dto/alert-metadata.dto';
import { AlertLevel } from 'src/common/enums/alert-level.enum';

/**
 * DTO for pushing a single generic alert record
 * Used for alerts that are not tied to a specific existing device type
 */
export class PushOtherAlertDto {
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
  @IsOptional()
  @IsOptional()
  cicSiteId?: number;

  @ApiProperty({
    description: 'Source identifier (device serial number or logical source ID)',
    example: 'OTHER-SRC-0001',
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
  pushAt: string;

  @ApiProperty({
    description: 'Unique Alert ID',
    example: '434803328403',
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
    description: 'Optional metadata (notifyRecipient and other contextual fields)',
    type: AlertMetadataDto,
    required: false,
  })
  @ValidateNested()
  @Type(() => AlertMetadataDto)
  @IsOptional()
  metadata?: AlertMetadataDto;
}
