import {
  IsString,
  IsOptional,
  IsNumber,
  IsInt,
  Min,
  Max,
  ValidateNested,
  IsNotEmpty,
  IsBoolean,
  IsObject,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AlertMessageDto } from 'src/common/dto/alert-message.dto';
import { AiAlertType } from 'src/modules/ai-monitoring/enums/ai-alert-type.enum';
import { PushAiAlertDto } from 'src/modules/ai-monitoring/dto/push.ai-alert.param.dto';
import { AiAlertMessageDto } from 'src/modules/ai-monitoring/dto/ai-alert-message.dto';
import { AiAlertMetadataDto } from 'src/modules/ai-monitoring/dto/ai-alert-metadata.dto';
import { PushEPermitAlertDto } from 'src/modules/e-permit/dto/push-alert.dto';
import { AlertLevel } from 'src/common/enums/alert-level.enum';
import { AlertMetadataDto } from 'src/common/dto/alert-metadata.dto';
import { NotifyRecipientDto } from 'src/common/dto/notify-recipient.dto';
import { PushAlertDto as ConfinedSpacePushAlertDto } from 'src/modules/confined-space-monitoring/dto/push.alert.param.dto';
import { PushAlertDto as SmartMonitoringPushAlertDto } from 'src/modules/smart-monitoring/dto/push.alert.param.dto';

/**
 * DTO for alert properties in SP Vendor alert
 */
export class SpVendorAlertPropertiesDto {
  @ApiProperty({
    description: 'Unique Alert ID',
    example: '30284930284',
  })
  @IsString()
  @IsNotEmpty()
  alertId: string;

  @ApiProperty({
    description: 'Alert Status',
    example: 0,
  })
  @IsInt()
  alertStatus: number;

  @ApiProperty({
    description: 'Alert Type (string format)',
    example: 'abnormal-body-temperature',
  })
  @IsString()
  @IsNotEmpty()
  alertType: string;

  @ApiProperty({
    description: 'Alert Level: 0-Notification, 1-Major, 2-Critical',
    example: 0,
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
    description: 'Alert value/number',
    example: 40,
  })
  @IsNumber()
  @IsOptional()
  alertNum?: number;

  constructor(params?: {
    alertId?: string;
    alertStatus?: number;
    alertType?: string;
    alertLevel?: number;
    alertMessage?: AlertMessageDto | { [key: string]: string };
    alertTime?: string;
    alertNum?: number;
  }) {
    if (params) {
      this.alertId = params.alertId ?? '';
      this.alertStatus = params.alertStatus ?? 0;
      this.alertType = params.alertType ?? '';
      this.alertLevel = params.alertLevel ?? 0;
      this.alertMessage =
        params.alertMessage instanceof AlertMessageDto
          ? params.alertMessage
          : ((params.alertMessage as AlertMessageDto) ?? {});
      this.alertTime = params.alertTime ?? '';
      this.alertNum = params.alertNum;
    }
  }
}

/**
 * DTO for notify recipient in additional properties
 */
export class SpVendorAlertNotifyRecipientDto {
  @ApiPropertyOptional({
    description: "Notify Recipient's Name",
    example: 'Mike',
  })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({
    description: "Notify Recipient's Phone",
    example: '65460369',
  })
  @IsString()
  @IsOptional()
  phone?: string;

  constructor(params?: { name?: string; phone?: string }) {
    if (params) {
      this.name = params.name;
      this.phone = params.phone;
    }
  }
}

/**
 * DTO for trigger personnel in additional properties
 */
export class SpVendorAlertTriggerPersonnelDto {
  @ApiPropertyOptional({
    description: 'Trigger Personnel ID',
    example: 'W1001',
  })
  @IsString()
  @IsOptional()
  id?: string;

  @ApiPropertyOptional({
    description: 'Trigger Personnel Name',
    example: 'Iris',
  })
  @IsString()
  @IsOptional()
  name?: string;

  constructor(params?: { id?: string; name?: string }) {
    if (params) {
      this.id = params.id;
      this.name = params.name;
    }
  }
}

/**
 * DTO for update alert properties in SP Vendor update request
 */
export class SpVendorUpdateAlertPropertiesDto {
  @ApiProperty({
    description: 'Unique Alert ID',
    example: '30284930284',
  })
  @IsString()
  @IsNotEmpty()
  alertId: string;

  @ApiProperty({
    description: 'Alert Status (0-Unprocessed, 1-Processing, 2-Processed)',
    example: 2,
    enum: [0, 1, 2],
  })
  @IsInt()
  @Min(0)
  @Max(2)
  alertStatus?: number;

  @ApiProperty({
    description: 'Alert Type (varies by category4S)',
    example: 'abnormal-body-temperature',
  })
  @IsString()
  @IsNotEmpty()
  alertType?: string;

  @ApiProperty({
    description: 'Alert Level (0-Notification, 1-Major, 2-Critical)',
    example: 0,
    enum: [0, 1, 2],
  })
  @IsInt()
  @Min(0)
  @Max(2)
  alertLevel?: number;
}

/**
 * DTO for update additional properties in SP Vendor update request
 */
export class SpVendorUpdateAdditionalPropertiesDto {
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
 * DTO for updating alert via SP Vendor API
 */
export class SpVendorUpdateAlertDto {
  @ApiProperty({
    description: 'Category 4S Type Code',
    example: 'smart-monitoring-device',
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
    type: SpVendorUpdateAlertPropertiesDto,
  })
  @ValidateNested()
  @Type(() => SpVendorUpdateAlertPropertiesDto)
  @IsNotEmpty()
  alertProperties: SpVendorUpdateAlertPropertiesDto;

  @ApiPropertyOptional({
    description: 'Additional Properties',
    type: SpVendorUpdateAdditionalPropertiesDto,
  })
  @ValidateNested()
  @Type(() => SpVendorUpdateAdditionalPropertiesDto)
  @IsOptional()
  additionalProperties?: SpVendorUpdateAdditionalPropertiesDto;
}

/**
 * DTO for additional properties in SP Vendor alert
 */
export class SpVendorAlertAdditionalPropertiesDto {
  @ApiPropertyOptional({
    description: 'Picture URL of alert (jpeg/jpg/png)',
    example: 'https://xxxx.jpeg',
  })
  @IsString()
  @IsOptional()
  imageUrl?: string;

  @ApiPropertyOptional({
    description: 'Notify Recipient Information',
    type: SpVendorAlertNotifyRecipientDto,
  })
  @ValidateNested()
  @Type(() => SpVendorAlertNotifyRecipientDto)
  @IsOptional()
  notifyRecipient?: SpVendorAlertNotifyRecipientDto;

  @ApiPropertyOptional({
    description: 'Trigger Personnel Information',
    type: SpVendorAlertTriggerPersonnelDto,
  })
  @ValidateNested()
  @Type(() => SpVendorAlertTriggerPersonnelDto)
  @IsOptional()
  triggerPersonnel?: SpVendorAlertTriggerPersonnelDto;

  constructor(params?: {
    imageUrl?: string;
    notifyRecipient?: SpVendorAlertNotifyRecipientDto | { name?: string; phone?: string };
    triggerPersonnel?: SpVendorAlertTriggerPersonnelDto | { id?: string; name?: string };
    thresholdMax?: number;
    thresholdMin?: number;
    workerId?: string;
    bioStatus?: boolean;
    sosFlag?: boolean;
  }) {
    if (params) {
      this.imageUrl = params.imageUrl;
      this.notifyRecipient =
        params.notifyRecipient instanceof SpVendorAlertNotifyRecipientDto
          ? params.notifyRecipient
          : params.notifyRecipient
            ? new SpVendorAlertNotifyRecipientDto(params.notifyRecipient)
            : undefined;
      this.triggerPersonnel =
        params.triggerPersonnel instanceof SpVendorAlertTriggerPersonnelDto
          ? params.triggerPersonnel
          : params.triggerPersonnel
            ? new SpVendorAlertTriggerPersonnelDto(params.triggerPersonnel)
            : undefined;
      this.thresholdMax = params.thresholdMax;
      this.thresholdMin = params.thresholdMin;
      this.workerId = params.workerId;
      this.bioStatus = params.bioStatus;
      this.sosFlag = params.sosFlag;
    }
  }

  @ApiPropertyOptional({
    description: 'Threshold Max',
    example: 30,
  })
  @IsNumber()
  @IsOptional()
  thresholdMax?: number;

  @ApiPropertyOptional({
    description: 'Threshold Min',
    example: 5,
  })
  @IsNumber()
  @IsOptional()
  thresholdMin?: number;

  @ApiPropertyOptional({
    description: 'Worker ID',
    example: 'W1001',
  })
  @IsString()
  @IsOptional()
  workerId?: string;

  @ApiPropertyOptional({
    description: 'Bio Status (Confined space)',
    example: true,
  })
  @IsBoolean()
  @IsOptional()
  bioStatus?: boolean;

  @ApiPropertyOptional({
    description: 'SOS Flag (Confined space)',
    example: true,
  })
  @IsBoolean()
  @IsOptional()
  sosFlag?: boolean;
}

/**
 * DTO for SP Vendor alert data item
 */
export class SpVendorAlertDto {
  @ApiProperty({
    description: 'Category 4S Type Code',
    example: 'ai-monitoring',
  })
  @IsString()
  category4S: string;

  @ApiProperty({
    description: 'A unique Site ID defined by solution vendor as the key for corresponding site',
    example: '1693279120646',
  })
  @IsString()
  siteId: string;

  @ApiPropertyOptional({
    description: 'A unique site ID provided by CIC',
    example: 594958493849,
  })
  @Type(() => Number)
  @IsNumber()
  @IsOptional()
  cicSiteId?: number;

  @ApiProperty({
    description: 'Device Serial Number',
    example: '868655077658237',
  })
  @IsString()
  deviceSn: string;

  @ApiProperty({
    description: 'Push timestamp (ISO 8601)',
    example: '2025-01-06T14:40:16+08:00',
  })
  @IsString()
  pushAt: string;

  @ApiProperty({
    description: 'Alert Properties',
    type: SpVendorAlertPropertiesDto,
  })
  @ValidateNested()
  @Type(() => SpVendorAlertPropertiesDto)
  @IsNotEmpty()
  alertProperties: SpVendorAlertPropertiesDto;

  @ApiPropertyOptional({
    description: 'Additional Properties',
    type: SpVendorAlertAdditionalPropertiesDto,
  })
  @ValidateNested()
  @Type(() => SpVendorAlertAdditionalPropertiesDto)
  @IsOptional()
  additionalProperties?: SpVendorAlertAdditionalPropertiesDto;

  constructor(params?: {
    category4S?: string;
    siteId?: string;
    cicSiteId?: number;
    deviceSn?: string;
    pushAt?: string;
    alertProperties?:
    | SpVendorAlertPropertiesDto
    | {
      alertId?: string;
      alertStatus?: number;
      alertType?: string;
      alertLevel?: number;
      alertMessage?: AlertMessageDto | { [key: string]: string };
      alertTime?: string;
      alertNum?: number;
    };
    additionalProperties?:
    | SpVendorAlertAdditionalPropertiesDto
    | {
      imageUrl?: string;
      notifyRecipient?: SpVendorAlertNotifyRecipientDto | { name?: string; phone?: string };
      triggerPersonnel?: SpVendorAlertTriggerPersonnelDto | { id?: string; name?: string };
    };
  }) {
    if (params) {
      this.category4S = params.category4S ?? '';
      this.siteId = params.siteId ?? '';
      this.cicSiteId = params.cicSiteId;
      this.deviceSn = params.deviceSn ?? '';
      this.pushAt = params.pushAt ?? '';
      this.alertProperties =
        params.alertProperties instanceof SpVendorAlertPropertiesDto
          ? params.alertProperties
          : new SpVendorAlertPropertiesDto(params.alertProperties);
      this.additionalProperties =
        params.additionalProperties instanceof SpVendorAlertAdditionalPropertiesDto
          ? params.additionalProperties
          : params.additionalProperties
            ? new SpVendorAlertAdditionalPropertiesDto(params.additionalProperties)
            : undefined;
    }
  }

  /**
   * Convert SP Vendor Alert to CMP PushAiAlertDto
   */
  toCMPAlert(): PushAiAlertDto {
    const alertMessage: AiAlertMessageDto = {
      'en-HK': this.alertProperties.alertMessage['en-HK'],
      'zh-HK': this.alertProperties.alertMessage['zh-HK'],
      'zh-CN': this.alertProperties.alertMessage['zh-CN'],
    };

    let metadata: AiAlertMetadataDto | undefined;
    if (this.additionalProperties) {
      metadata = {
        notifyRecipient: this.additionalProperties.notifyRecipient
          ? {
            StaffID: this.additionalProperties.notifyRecipient.name, // Use name as StaffID if no ID provided
            name: this.additionalProperties.notifyRecipient.name,
            phone: this.additionalProperties.notifyRecipient.phone,
          }
          : undefined,
        triggerPersonnel: this.additionalProperties.triggerPersonnel?.name,
        imageUrl: this.additionalProperties.imageUrl,
      };
    }

    return {
      siteId: this.siteId,
      cicSiteId: this.cicSiteId,
      deviceSn: this.deviceSn,
      pushTime: this.pushAt,
      alertId: this.alertProperties.alertId,
      alertType: this.alertProperties.alertType,
      alertLevel: this.alertProperties.alertLevel,
      alertMessage: alertMessage,
      alertTime: this.alertProperties.alertTime,
      metadata: metadata,
    };
  }

  /**
   * Convert SP Vendor Alert to CMP PushEPermitAlertDto
   */
  toEPermitAlert(): PushEPermitAlertDto {
    let metadata: AlertMetadataDto | undefined;
    if (this.additionalProperties?.notifyRecipient) {
      const notifyRecipient: NotifyRecipientDto = {
        StaffID: this.additionalProperties.notifyRecipient.name,
        name: this.additionalProperties.notifyRecipient.name,
        phone: this.additionalProperties.notifyRecipient.phone,
      };
      metadata = {
        notifyRecipient,
      };
    }

    return {
      siteId: this.siteId,
      cicSiteId: this.cicSiteId,
      epermitId: this.deviceSn,
      pushTime: this.pushAt,
      alertId: this.alertProperties.alertId,
      alertLevel: this.alertProperties.alertLevel as AlertLevel,
      alertTime: this.alertProperties.alertTime,
      alertType: this.alertProperties.alertType,
      alertMessage: this.alertProperties.alertMessage,
      metadata,
    };
  }

  /**
   * Convert SP Vendor Alert to CMP ConfinedSpacePushAlertDto
   */
  toConfinedSpaceAlert(): ConfinedSpacePushAlertDto {
    let metadata: AlertMetadataDto | undefined;
    if (this.additionalProperties?.notifyRecipient) {
      const notifyRecipient: NotifyRecipientDto = {
        StaffID: this.additionalProperties.notifyRecipient.name,
        name: this.additionalProperties.notifyRecipient.name,
        phone: this.additionalProperties.notifyRecipient.phone,
      };
      metadata = {
        notifyRecipient,
        ...this.additionalProperties,
      };
    }

    return {
      siteId: this.siteId,
      cicSiteId: this.cicSiteId,
      deviceSn: this.deviceSn,
      deviceName: this.deviceSn,
      pushTime: this.pushAt,
      alertId: this.alertProperties.alertId,
      alertLevel: this.alertProperties.alertLevel as AlertLevel,
      alertType: this.alertProperties.alertType,
      alertMessage: this.alertProperties.alertMessage,
      alertTime: this.alertProperties.alertTime,
      alertNum: this.alertProperties.alertNum ?? 0,
      thresholdMax: this.additionalProperties?.thresholdMax,
      thresholdMin: this.additionalProperties?.thresholdMin,
      workerId: this.additionalProperties?.workerId,
      bioStatus: this.additionalProperties?.bioStatus,
      sosFlag: this.additionalProperties?.sosFlag,
      metadata,
    };
  }

  /**
   * Convert SP Vendor Alert to CMP SmartMonitoringPushAlertDto
   */
  toSmartMonitoringAlert(): SmartMonitoringPushAlertDto {
    let metadata: AlertMetadataDto | undefined;
    if (this.additionalProperties?.notifyRecipient) {
      const notifyRecipient: NotifyRecipientDto = {
        StaffID: this.additionalProperties.notifyRecipient.name,
        name: this.additionalProperties.notifyRecipient.name,
        phone: this.additionalProperties.notifyRecipient.phone,
      };
      metadata = {
        notifyRecipient,
        triggerPersonnel: this.additionalProperties.triggerPersonnel,
        imageUrl: this.additionalProperties.imageUrl,
      };
    }

    return {
      siteId: this.siteId,
      cicSiteId: this.cicSiteId,
      deviceSn: this.deviceSn,
      pushTime: this.pushAt,
      alertId: this.alertProperties.alertId,
      alertType: this.alertProperties.alertType,
      alertLevel: this.alertProperties.alertLevel,
      alertMessage: this.alertProperties.alertMessage,
      alertTime: this.alertProperties.alertTime,
      alertNum: this.alertProperties.alertNum,
      metadata,
    };
  }
}

/**
 * DTO for SP Vendor API alerts response data
 */
export class SpVendorAlertsResponseDataDto {
  @ApiProperty({
    description: 'List of alerts',
    type: [SpVendorAlertDto],
  })
  @ValidateNested({ each: true })
  @Type(() => SpVendorAlertDto)
  list: SpVendorAlertDto[];
}

/**
 * DTO for SP Vendor API alerts response
 */
export class SpVendorAlertsResponseDto {
  @ApiProperty({
    description: 'Response code',
    example: 10000,
  })
  @Type(() => Number)
  @IsInt()
  code: number;

  @ApiProperty({
    description: 'Response message',
    example: 'success',
  })
  @IsString()
  msg: string;

  @ApiProperty({
    description: 'Response data',
    type: SpVendorAlertsResponseDataDto,
  })
  @ValidateNested()
  @Type(() => SpVendorAlertsResponseDataDto)
  data: SpVendorAlertsResponseDataDto;
}
