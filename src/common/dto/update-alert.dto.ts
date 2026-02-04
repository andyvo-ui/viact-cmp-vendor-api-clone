import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  ValidateNested,
  IsInt,
  Min,
  Max,
  IsIn,
  IsObject,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AlertMessageDto } from './alert-message.dto';
import { NotifyRecipientDto } from './notify-recipient.dto';
import { CATEGORY_4S_VALUES } from '../constants/category4s.constant';

/**
 * DTO for updating alert properties
 */
export class UpdateAlertPropertiesDto {
  @ApiPropertyOptional({
    description: 'Alert ID',
    example: '30284930284',
  })
  @IsString()
  @IsOptional()
  alertId?: string;

  @ApiPropertyOptional({
    description: 'Alert Status (0-Unprocessed, 1-Processing, 2-Processed)',
    example: 0,
    enum: [0, 1, 2],
  })
  @IsInt()
  @Min(0)
  @Max(2)
  @IsOptional()
  alertStatus?: number;

  @ApiPropertyOptional({
    description: 'Alert Type (varies by category4S)',
    example: 'abnormal-body-temperature',
  })
  @IsString()
  @IsOptional()
  alertType?: string;

  @ApiPropertyOptional({
    description: 'Alert Level (0-Notification, 1-Major, 2-Critical)',
    example: 0,
    enum: [0, 1, 2],
  })
  @IsInt()
  @Min(0)
  @Max(2)
  @IsOptional()
  alertLevel?: number;

  @ApiPropertyOptional({
    description: 'Alert Message in multiple languages. Supports any language code as key (e.g., en-HK, zh-HK, zh-CN, en-US, etc.)',
    type: AlertMessageDto,
    example: {
      'en-HK': 'Temperature Alert',
      'zh-HK': '溫度警報',
      'zh-CN': '温度警报',
    },
  })
  @IsObject()
  @IsOptional()
  alertMessage?: AlertMessageDto;

  @ApiPropertyOptional({
    description: 'Alert Time (ISO 8601)',
    example: '2025-01-06T14:40:16+08:00',
  })
  @IsString()
  @IsOptional()
  alertTime?: string;

  @ApiPropertyOptional({
    description: 'Alert value/number (optional, depends on alert type)',
    example: 40,
  })
  @IsNumber()
  @IsOptional()
  alertNum?: number;
}

/**
 * DTO for updating additional properties
 */
export class UpdateAdditionalPropertiesDto {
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

  @ApiPropertyOptional({
    description: 'Process Time (ISO 8601)',
    example: '2025-01-06T14:40:16+10:00',
  })
  @IsString()
  @IsOptional()
  processTime?: string;

  @ApiPropertyOptional({
    description: 'Process Person',
    example: 'xxxxx',
  })
  @IsString()
  @IsOptional()
  processPerson?: string;

  @ApiPropertyOptional({
    description: 'Process Remarks',
    example: 'This alert has been handled.',
  })
  @IsString()
  @IsOptional()
  processRemarks?: string;
}

/**
 * DTO for updating a single alert
 */
export class UpdateAlertDto {
  @ApiPropertyOptional({
    description: 'Site ID',
    example: 'CIC_SP1',
  })
  @IsString()
  @IsOptional()
  siteId?: string;

  @ApiPropertyOptional({
    description: 'CIC Site ID',
    example: 1,
  })
  @IsNumber()
  @IsOptional()
  cicSiteId?: number;

  @ApiPropertyOptional({
    description: 'Category 4S Type Code',
    example: 'smart-monitoring-device',
  })
  @IsString()
  @IsIn(CATEGORY_4S_VALUES, {
    message: `category4S must be one of: ${CATEGORY_4S_VALUES.join(', ')}`,
  })
  @IsOptional()
  category4S: string;

  @ApiPropertyOptional({
    description: 'Device Serial Number',
    example: '868655077658237',
  })
  @IsString()
  @IsOptional()
  deviceSn?: string;

  @ApiPropertyOptional({
    description: 'Push timestamp (ISO 8601)',
    example: '2025-01-06T14:40:16+08:00',
  })
  @IsString()
  @IsOptional()
  pushAt?: string;

  @ApiPropertyOptional({
    description: 'Alert Properties',
    type: UpdateAlertPropertiesDto,
  })
  @ValidateNested()
  @Type(() => UpdateAlertPropertiesDto)
  @IsOptional()
  alertProperties?: UpdateAlertPropertiesDto;

  @ApiPropertyOptional({
    description:
      'Additional properties for alert. Accepts any custom key-value pairs without predefined schema.',
    type: 'object',
    additionalProperties: true,
    example: {
      imageUrl: 'https://xxxx.jpeg',
      notifyRecipient: {
        StaffID: '5743763',
        name: 'Mike',
        phone: '65460369',
      },
      triggerPersonnel: {
        id: 'W1001',
        name: 'Iris',
      },
      processTime: '2025-01-06T14:40:16+10:00',
      processPerson: 'xxxxx',
      processRemarks: 'This alert has been handled.',
      customField: 'any value',
    },
  })
  @IsObject()
  @IsOptional()
  additionalProperties?: Record<string, any>;
}
