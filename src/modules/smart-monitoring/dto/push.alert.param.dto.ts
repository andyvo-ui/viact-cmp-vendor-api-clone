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
import { AlertMessageDto } from './alert-message.dto';
import { AlertMetadataDto } from './alert-metadata.dto';
import { AlertType } from '../enums/alert-type.enum';

/**
 * DTO for pushing alert data
 * Note: Either siteId or cicSiteId must be provided (validated at service level)
 */
export class PushAlertDto {
  @ApiProperty({
    description: 'Site ID, either cicSiteId or siteId is required',
    example: '1693279120646',
    required: false,
  })
  @IsString()
  @ValidateIf((o) => o.siteId !== undefined || !o.cicSiteId)
  @IsNotEmpty({ message: 'siteId must not be empty if provided' })
  siteId?: string;

  @ApiProperty({
    description: 'cicSiteId, either cicSiteId or siteId is required',
    example: 438493849,
    required: false,
  })
  @IsNumber()
  @ValidateIf((o) => o.cicSiteId !== undefined || !o.siteId)
  @IsNotEmpty({ message: 'cicSiteId must not be empty if provided' })
  cicSiteId?: number;

  @ApiProperty({
    description: 'Device SN',
    example: 'SN-8655078237',
  })
  @IsString()
  @IsNotEmpty()
  deviceSn: string;

  @ApiProperty({
    description: 'Push Time (ISO 8601)',
    example: '2025-01-06T14:40:16+08:00',
  })
  @IsString()
  @IsNotEmpty()
  pushTime: string;

  @ApiProperty({
    description: 'The unique number of the alert',
    example: 'ALERT-20250106-001',
  })
  @IsString()
  @IsNotEmpty()
  alertId: string;

  @ApiProperty({
    description: 'Alert Type',
    example: AlertType.ABNORMAL_BLOOD_PRESSURE,
    enum: AlertType,
    enumName: 'AlertType',
  })
  @IsEnum(AlertType)
  alertType: AlertType;

  @ApiProperty({
    description: 'Alert Level (default 0)',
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
    description: 'Alert Message Object',
    type: AlertMessageDto,
    example: {
      'zh-CN': '血压异常',
      'zh-HK': '血壓異常',
      'en-HK': 'Abnormal blood pressure',
    },
  })
  @ValidateNested()
  @Type(() => AlertMessageDto)
  @IsNotEmpty()
  alertMessage: AlertMessageDto;

  @ApiProperty({
    description: 'Alert Time (ISO 8601)',
    example: '2025-01-06T14:40:16+08:00',
  })
  @IsString()
  @IsNotEmpty()
  alertTime: string;

  @ApiProperty({
    description: 'Alert value. When alertType is 1, 2, 5, or 7, it is not empty.',
    example: 150.5,
    required: false,
  })
  @ValidateIf((o: PushAlertDto) => [
    AlertType.ABNORMAL_BLOOD_PRESSURE,
    AlertType.ABNORMAL_BODY_TEMPERATURE,
    AlertType.ABNORMAL_HEARTBEAT,
    AlertType.LOW_BATTERY,
  ].includes(o.alertType))
  @IsNumber()
  @IsOptional()
  alertNum?: number;

  @ApiProperty({
    description: 'Optional fields',
    type: AlertMetadataDto,
    required: false,
    example: {
      notifyRecipient: {
        name: 'John Doe',
        phone: '+85212345678',
      },
    },
  })
  @ValidateNested()
  @Type(() => AlertMetadataDto)
  @IsOptional()
  metadata?: AlertMetadataDto;
}

