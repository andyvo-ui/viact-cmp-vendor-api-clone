import {
  IsString,
  IsOptional,
  IsNumber,
  IsNotEmpty,
  ValidateNested,
  ValidateIf,
  IsInt,
  Min,
  Max,
  IsEnum,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { AiAlertMessageDto } from '../../ai-monitoring/dto/ai-alert-message.dto';
import { AiAlertMetadataDto } from '../../ai-monitoring/dto/ai-alert-metadata.dto';
import { TowerCraneAlertType } from '../enums/tower-crane-alert-type.enum';

/**
 * DTO for pushing Tower Crane alert data
 * API 15.3HW-TC-003 Push alerts data
 * Note: Either siteId or cicSiteId must be provided (validated at service level)
 */
export class PushTowerCraneAlertDto {
  @ApiProperty({
    description: 'Site ID, either cicSiteId or siteId is required',
    example: '1696483888072',
    required: false,
  })
  @IsString()
  @ValidateIf((o) => o.siteId !== undefined || !o.cicSiteId)
  @IsNotEmpty({ message: 'siteId must not be empty if provided' })
  siteId?: string;

  @ApiProperty({
    description: 'cicSiteId, either cicSiteId or siteId is required',
    example: 54548493849,
    required: false,
  })
  @IsNumber()
  @ValidateIf((o) => o.cicSiteId !== undefined || !o.siteId)
  @IsNotEmpty({ message: 'cicSiteId must not be empty if provided' })
  cicSiteId?: number;

  @ApiProperty({
    description: 'Device SN',
    example: 'HCMJAE91J00061266',
  })
  @IsString()
  @IsNotEmpty()
  deviceSn: string;

  @ApiProperty({
    description: 'Push Time (ISO 8601)',
    example: '2025-04-21T15:41:43+08:00',
  })
  @IsString()
  @IsNotEmpty()
  pushTime: string;

  @ApiProperty({
    description: 'The unique number of the alert',
    example: '434803328403',
  })
  @IsString()
  @IsNotEmpty()
  alertId: string;

  @ApiProperty({
    description: 'Alert Type (1-5)',
    example: TowerCraneAlertType.PEOPLE_IN_LIFTING_RANGE,
    enum: TowerCraneAlertType,
    enumName: 'TowerCraneAlertType',
  })
  @IsEnum(TowerCraneAlertType)
  alertType: TowerCraneAlertType;

  @ApiProperty({
    description: 'Alert Level (0-Notification, 1-Major, 2-Critical, default 0)',
    example: 0,
    enum: [0, 1, 2],
    enumName: 'AlertLevel',
    default: 0,
  })
  @IsInt()
  @Min(0)
  @Max(2)
  alertLevel: number;

  @ApiProperty({
    description: 'Alert Message Object with multilingual support',
    type: AiAlertMessageDto,
    example: {
      'en-HK': 'There are people in the lifting range',
      'zh-HK': '起重範圍內有人員',
      'zh-CN': '起重范围内有人员',
    },
  })
  @ValidateNested()
  @Type(() => AiAlertMessageDto)
  @IsNotEmpty()
  alertMessage: AiAlertMessageDto;

  @ApiProperty({
    description: 'Alert Time (ISO 8601)',
    example: '2025-04-21T15:41:43+08:00',
  })
  @IsString()
  @IsNotEmpty()
  alertTime: string;

  @ApiProperty({
    description: 'Optional metadata (notifyRecipient, triggerPersonnel, imageUrl)',
    type: AiAlertMetadataDto,
    required: false,
    example: {
      notifyRecipient: {
        StaffID: '5743763',
        name: 'Mike',
        phone: '65460369',
      },
      triggerPersonnel: 'Jack',
      imageUrl: 'https://xxxx.jpeg',
    },
  })
  @ValidateNested()
  @Type(() => AiAlertMetadataDto)
  @IsOptional()
  metadata?: AiAlertMetadataDto;
}
