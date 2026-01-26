import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  ValidateNested,
  IsIn,
  IsInt,
  Min,
  Max,
  ValidateIf,
  IsObject,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CATEGORY_4S_VALUES } from 'src/common/constants/category4s.constant';
import { AlertMessageDto } from './alert-message.dto';
import { NotifyRecipientDto } from './notify-recipient.dto';

/**
 * DTO for alert properties in unified alert payload
 */
export class AlertPropertiesDto {
  @ApiProperty({
    description: 'Unique Alert ID',
    example: '30284930284',
  })
  @IsString()
  @IsNotEmpty()
  alertId: string;

  @ApiProperty({
    description: 'Alert Status (0-Unprocessed, 1-Processing, 2-Processed)',
    example: 0,
    enum: [0, 1, 2],
  })
  @IsInt()
  @Min(0)
  @Max(2)
  alertStatus: number;

  @ApiProperty({
    description: 'Alert Type (varies by category4S)',
    example: 'abnormal-body-temperature',
  })
  @IsString()
  @IsNotEmpty()
  alertType: string;

  @ApiProperty({
    description: 'Alert Level (0-Notification, 1-Major, 2-Critical)',
    example: 0,
    enum: [0, 1, 2],
  })
  @IsInt()
  @Min(0)
  @Max(2)
  alertLevel: number;

  @ApiProperty({
    description: 'Alert Message in multiple languages. Supports any language code as key (e.g., en-HK, zh-HK, zh-CN, en-US, etc.)',
    type: AlertMessageDto,
    example: {
      'en-HK': 'Temperature Alert',
      'zh-HK': '溫度警報',
      'zh-CN': '温度警报',
    },
  })
  @IsObject()
  @IsNotEmpty()
  alertMessage: AlertMessageDto;

  @ApiProperty({
    description: 'Alert Time (ISO 8601)',
    example: '2025-01-06T14:40:16+08:00',
  })
  @IsString()
  @IsNotEmpty()
  alertTime: string;

  @ApiPropertyOptional({
    description: 'Alert value/number (optional, depends on alert type)',
    example: 40,
  })
  @IsNumber()
  @IsOptional()
  alertNum?: number;
}

/**
 * DTO for additional properties in unified alert payload
 */
export class AdditionalPropertiesDto {
  @ApiPropertyOptional({
    description: 'Image URL of alert',
    example: 'https://xxxx.jpeg',
  })
  @IsString()
  @IsOptional()
  imageUrl?: string;

  @ApiPropertyOptional({
    description: 'Notify Recipient Information',
    type: NotifyRecipientDto,
  })
  @ValidateNested()
  @Type(() => NotifyRecipientDto)
  @IsOptional()
  notifyRecipient?: NotifyRecipientDto;

  @ApiPropertyOptional({
    description: 'Trigger Personnel Information',
    type: Object,
    example: {
      id: 'W1001',
      name: 'Iris',
    },
  })
  @IsOptional()
  triggerPersonnel?: {
    id?: string;
    name?: string;
  };
}

/**
 * Unified DTO for pushing alert data from SP vendor
 * Routes to appropriate service based on category4S
 */
export class PushAlertDto {
  @ApiProperty({
    description: 'Category 4S Type Code',
    example: 'smart-monitoring-device',
    enum: CATEGORY_4S_VALUES,
  })
  @IsString()
  @IsNotEmpty()
  @IsIn(CATEGORY_4S_VALUES, {
    message: `category4S must be one of: ${CATEGORY_4S_VALUES.join(', ')}`,
  })
  category4S: string;

  @ApiProperty({
    description: 'Site ID',
    example: '1693279120646',
  })
  @IsOptional()
  @ValidateIf((o) => !o.cicSiteId)
  @IsString()
  @IsNotEmpty()
  siteId?: string;

  @ApiProperty({
    description: 'CIC Site ID',
    example: 1,
  })
  @IsOptional()
  @ValidateIf((o) => !o.siteId)
  @IsNumber()
  @IsNotEmpty()
  cicSiteId?: number;

  @ApiProperty({
    description: 'Device Serial Number',
    example: '868655077658237',
  })
  @IsString()
  @IsNotEmpty()
  deviceSn: string;

  @ApiProperty({
    description: 'Push timestamp (ISO 8601)',
    example: '2025-01-06T14:40:16+08:00',
  })
  @IsString()
  @IsNotEmpty()
  pushAt: string;

  @ApiProperty({
    description: 'Alert Properties',
    type: AlertPropertiesDto,
  })
  @ValidateNested()
  @Type(() => AlertPropertiesDto)
  @IsNotEmpty()
  alertProperties: AlertPropertiesDto;

  @ApiPropertyOptional({
    description: 'Additional Properties',
    type: AdditionalPropertiesDto,
  })
  @ValidateNested()
  @Type(() => AdditionalPropertiesDto)
  @IsOptional()
  additionalProperties?: AdditionalPropertiesDto;
}
