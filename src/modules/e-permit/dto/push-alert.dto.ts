import {
  IsString,
  IsOptional,
  IsNumber,
  IsNotEmpty,
  ValidateNested,
  IsEnum,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { AlertMessageDto } from 'src/common/dto/alert-message.dto';
import { AlertMetadataDto } from 'src/common/dto/alert-metadata.dto';
import { AlertLevel } from 'src/common/enums/alert-level.enum';
import { EPermitAlertType } from '../enums/e-permit-alert-type.enum';

/**
 * DTO for pushing a single E-Permit alert record
 * 20.3SW-PTW-003 Push alerts data
 */
export class PushEPermitAlertDto {
  @ApiProperty({
    description: 'Site ID - either siteId or cicSiteId is required',
    example: 'ORG-VIACT-001',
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
    description: 'E-Permit ID',
    example: '8403438443',
  })
  @IsString()
  @IsNotEmpty()
  epermitId: string;

  @ApiProperty({
    description: 'Push Time (ISO 8601)',
    example: '2025-01-10T15:41:43+08:00',
  })
  @IsString()
  @IsNotEmpty()
  pushTime: string;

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
    description: 'Alert Type',
    example: EPermitAlertType.PERMIT_EXPIRING_SOON,
    enum: EPermitAlertType,
    enumName: 'EPermitAlertType',
  })
  @IsEnum(EPermitAlertType)
  alertType: EPermitAlertType;

  @ApiProperty({
    description: 'Alert Message in multiple languages',
    type: AlertMessageDto,
  })
  @ValidateNested()
  @Type(() => AlertMessageDto)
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

