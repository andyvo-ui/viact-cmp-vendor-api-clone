import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  ValidateNested,
  ValidateIf,
  IsIn,
  IsDateString,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional, ApiExtraModels } from '@nestjs/swagger';
import { CATEGORY_4S_VALUES, CATEGORY_4S } from 'src/common/constants/category4s.constant';
import {
  DevicePropertiesDto,
  MachinePropertiesDto,
  AdditionalPropertiesDto,
} from './base-device-properties.dto';
import { ConfinedSpaceDevicePropertiesDto } from './push-confined-space-device.dto';
import { LockKeyDevicePropertiesDto } from './push-lock-key-device.dto';
import { ScaffoldCouplerDevicePropertiesDto } from './push-scaffold-coupler-device.dto';
import { DigitalizedTrackingAdditionalPropertiesDto } from './push-digitalized-tracking-additional-properties.dto';
import { SmartMonitoringAdditionalPropertiesDto } from './push-smart-monitoring-additional-properties.dto';
import { PushDeviceWorkerDto } from './push-device-worker.dto';
import { TowerCraneAdditionalPropertiesDto } from './push-tower-crane-additional-properties.dto';
import { TrainingRecordPropertiesDto } from './push-vr-training-record-properties.dto';
import { IsValidDeviceProperties } from './validators/device-properties.validator';
import { IsValidAdditionalProperties } from './validators/additional-properties.validator';

/**
 * Unified DTO for pushing device data from SP vendor
 * Validates payload based on category4S field
 */
@ApiExtraModels(
  DevicePropertiesDto,
  ConfinedSpaceDevicePropertiesDto,
  LockKeyDevicePropertiesDto,
  ScaffoldCouplerDevicePropertiesDto,
  AdditionalPropertiesDto,
  SmartMonitoringAdditionalPropertiesDto,
  TowerCraneAdditionalPropertiesDto,
  DigitalizedTrackingAdditionalPropertiesDto,
  PushDeviceWorkerDto,
)
export class PushDeviceDto {
  constructor(partial?: Partial<PushDeviceDto>) {
    if (partial) {
      Object.assign(this, partial);
    }
  }

  @ApiPropertyOptional({
    description: 'Category 4S Type Code (optional for e-permit, inferred from epermitProperties)',
    example: 'ai-monitoring',
    enum: CATEGORY_4S_VALUES,
  })
  @IsString()
  @IsOptional()
  @IsIn(CATEGORY_4S_VALUES, {
    message: `category4S must be one of: ${CATEGORY_4S_VALUES.join(', ')}`,
  })
  category4S?: string;

  @ApiProperty({
    description: 'Site ID',
    example: '1693279120646',
  })
  @IsString()
  @IsNotEmpty()
  @ValidateIf((o) => !o.cicSiteId)
  siteId?: string;

  @ApiPropertyOptional({
    description: 'CIC Site ID',
    example: 438493849,
  })
  @IsNumber()
  @IsOptional()
  @ValidateIf((o) => !o.siteId || o.cicSiteId !== undefined)
  cicSiteId?: number;

  @ApiPropertyOptional({
    description: 'Push timestamp (ISO 8601) - required for IoT devices, optional for e-permit',
    example: '2025-01-06T14:40:16+08:00',
  })
  @IsString()
  @IsDateString({}, { message: 'pushAt must be a valid ISO 8601 datetime string' })
  @IsOptional()
  @ValidateIf((o) => o.category4S !== CATEGORY_4S.E_PERMIT)
  pushAt?: string;

  @ApiPropertyOptional({
    description:
      'Device properties (required for IoT devices). Structure varies by category4S: ' +
      'ai-monitoring/tower-crane/mobile-plant-operation/mewp/others: base properties only; ' +
      'confined-space: requires spaceName and locationType; ' +
      'lock-key: requires lockType, blnState, and locationType; ' +
      'scaffold-coupler: requires expirationTime, deviceType, and direction',
    oneOf: [
      { $ref: '#/components/schemas/DevicePropertiesDto' },
      { $ref: '#/components/schemas/ConfinedSpaceDevicePropertiesDto' },
      { $ref: '#/components/schemas/LockKeyDevicePropertiesDto' },
      { $ref: '#/components/schemas/ScaffoldCouplerDevicePropertiesDto' },
    ],
  })
  @ValidateNested()
  @Type(({ object }) => {
    const category4S = (object as PushDeviceDto)?.category4S;
    switch (category4S) {
      case CATEGORY_4S.CONFINED_SPACE:
        return ConfinedSpaceDevicePropertiesDto;
      case CATEGORY_4S.LOCK_KEY:
        return LockKeyDevicePropertiesDto;
      case CATEGORY_4S.SCAFFOLD_COUPLER:
        return ScaffoldCouplerDevicePropertiesDto;
      default:
        return DevicePropertiesDto;
    }
  })
  @ValidateIf(
    (o) =>
      o.category4S !== CATEGORY_4S.E_PERMIT &&
      o.category4S !== CATEGORY_4S.DIGITALISED_TRACKING_SYSTEM &&
      o.category4S !== CATEGORY_4S.VR_TRAINING,
  )
  @IsValidDeviceProperties()
  @IsOptional()
  deviceProperties?:
    | DevicePropertiesDto
    | ConfinedSpaceDevicePropertiesDto
    | LockKeyDevicePropertiesDto
    | ScaffoldCouplerDevicePropertiesDto;

  @ApiPropertyOptional({
    description: 'Machine properties (for ai-monitoring, mobile-plant-operation)',
    type: MachinePropertiesDto,
  })
  @ValidateNested()
  @Type(() => MachinePropertiesDto)
  @IsOptional()
  machineProperties?: MachinePropertiesDto;

  @ApiPropertyOptional({
    description:
      'Additional properties. Structure varies by category4S: ' +
      'smart-monitoring-device: can include imageUrl, zoneId, coordinateSystem in addition to base properties; ' +
      'tower-crane: can include zoneId, coordinateSystem in addition to base properties; ' +
      'digitalized-tracking-system: can include qrCode, size, operationManual in addition to base properties; ' +
      'other categories: base properties only (remark, streamUrl, locationDesc, locationUrl, planX, planY)',
    oneOf: [
      { $ref: '#/components/schemas/AdditionalPropertiesDto' },
      { $ref: '#/components/schemas/SmartMonitoringAdditionalPropertiesDto' },
      { $ref: '#/components/schemas/TowerCraneAdditionalPropertiesDto' },
      { $ref: '#/components/schemas/DigitalizedTrackingAdditionalPropertiesDto' },
    ],
  })
  @ValidateNested()
  @Type(({ object }) => {
    const category4S = (object as PushDeviceDto)?.category4S;
    switch (category4S) {
      case CATEGORY_4S.SMART_MONITORING_DEVICE:
        return SmartMonitoringAdditionalPropertiesDto;
      case CATEGORY_4S.TOWER_CRANE:
        return TowerCraneAdditionalPropertiesDto;
      case CATEGORY_4S.DIGITALISED_TRACKING_SYSTEM:
        return DigitalizedTrackingAdditionalPropertiesDto;
      default:
        return AdditionalPropertiesDto;
    }
  })
  @IsValidAdditionalProperties()
  @IsOptional()
  additionalProperties?:
    | AdditionalPropertiesDto
    | SmartMonitoringAdditionalPropertiesDto
    | TowerCraneAdditionalPropertiesDto
    | DigitalizedTrackingAdditionalPropertiesDto;

  @ApiPropertyOptional({
    description: 'Worker properties (required for smart-monitoring-device category)',
    type: PushDeviceWorkerDto,
  })
  @ValidateNested()
  @Type(() => PushDeviceWorkerDto)
  @ValidateIf((o) => o.category4S === CATEGORY_4S.SMART_MONITORING_DEVICE)
  @IsOptional()
  worker?: PushDeviceWorkerDto;

  @ApiPropertyOptional({
    description: 'E-permit properties (required for e-permit category)',
    type: Object,
  })
  @ValidateNested()
  @Type(() => Object)
  @ValidateIf((o) => o.category4S === CATEGORY_4S.E_PERMIT)
  @IsOptional()
  epermitProperties?: any;

  @ApiPropertyOptional({
    description: 'Plant Tool properties (required for digitalized-tracking-system category)',
    type: Object,
  })
  @ValidateNested()
  @Type(() => Object)
  @ValidateIf((o) => o.category4S === CATEGORY_4S.DIGITALISED_TRACKING_SYSTEM)
  @IsOptional()
  plantToolProperties?: any;

  @ApiPropertyOptional({
    description: 'Training Record properties (required for vr-training category)',
    type: TrainingRecordPropertiesDto,
  })
  @ValidateNested()
  @Type(() => TrainingRecordPropertiesDto)
  @ValidateIf((o) => o.category4S === CATEGORY_4S.VR_TRAINING)
  @IsOptional()
  trainingRecordProperties?: TrainingRecordPropertiesDto;
}
