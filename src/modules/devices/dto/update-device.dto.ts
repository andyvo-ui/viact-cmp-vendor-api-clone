import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  ValidateNested,
  ValidateIf,
  IsIn,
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
import { UpdateDevicePropertiesDto } from './update-device-properties.dto';
import { IsValidDeviceProperties } from './validators/device-properties.validator';
import { IsValidAdditionalProperties } from './validators/additional-properties.validator';

/**
 * DTO for PATCH device (update).
 * Required: category4S, siteId, pushAt, deviceProperties.deviceName.
 * Other fields optional.
 */
@ApiExtraModels(
  UpdateDevicePropertiesDto,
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
export class UpdateDeviceDto {
  @ApiProperty({
    description: 'Category 4S Type Code',
    example: 'ai-monitoring',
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
  @IsString()
  @IsNotEmpty()
  siteId: string;

  @ApiProperty({
    description: 'Push timestamp (ISO 8601)',
    example: '2025-01-06T14:40:16+08:00',
  })
  @IsString()
  @IsNotEmpty()
  pushAt: string;

  @ApiProperty({
    description: 'Device properties; deviceName is required',
    type: UpdateDevicePropertiesDto,
  })
  @ValidateNested()
  @Type(() => UpdateDevicePropertiesDto)
  @IsNotEmpty()
  deviceProperties: UpdateDevicePropertiesDto;

  @ApiPropertyOptional({
    description: 'CIC Site ID',
    example: 438493849,
  })
  @IsNumber()
  @IsOptional()
  cicSiteId?: number;

  @ApiPropertyOptional({
    description: 'Machine properties (for ai-monitoring, mobile-plant-operation)',
    type: MachinePropertiesDto,
  })
  @ValidateNested()
  @Type(() => MachinePropertiesDto)
  @IsOptional()
  machineProperties?: MachinePropertiesDto;

  @ApiPropertyOptional({
    description: 'Additional properties',
    oneOf: [
      { $ref: '#/components/schemas/AdditionalPropertiesDto' },
      { $ref: '#/components/schemas/SmartMonitoringAdditionalPropertiesDto' },
      { $ref: '#/components/schemas/TowerCraneAdditionalPropertiesDto' },
      { $ref: '#/components/schemas/DigitalizedTrackingAdditionalPropertiesDto' },
    ],
  })
  @ValidateNested()
  @Type(({ object }) => {
    const category4S = (object as UpdateDeviceDto)?.category4S;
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
    description: 'Worker properties (for smart-monitoring-device category)',
    type: PushDeviceWorkerDto,
  })
  @ValidateNested()
  @Type(() => PushDeviceWorkerDto)
  @ValidateIf((o) => o.category4S === CATEGORY_4S.SMART_MONITORING_DEVICE)
  @IsOptional()
  worker?: PushDeviceWorkerDto;

  @ApiPropertyOptional({
    description: 'E-permit properties (for e-permit category)',
    type: Object,
  })
  @ValidateNested()
  @Type(() => Object)
  @ValidateIf((o) => o.category4S === CATEGORY_4S.E_PERMIT)
  @IsOptional()
  epermitProperties?: any;

  @ApiPropertyOptional({
    description: 'Plant Tool properties (for digitalized-tracking-system category)',
    type: Object,
  })
  @ValidateNested()
  @Type(() => Object)
  @ValidateIf((o) => o.category4S === CATEGORY_4S.DIGITALISED_TRACKING_SYSTEM)
  @IsOptional()
  plantToolProperties?: any;

  @ApiPropertyOptional({
    description: 'Training Record properties (for vr-training category)',
    type: TrainingRecordPropertiesDto,
  })
  @ValidateNested()
  @Type(() => TrainingRecordPropertiesDto)
  @ValidateIf((o) => o.category4S === CATEGORY_4S.VR_TRAINING)
  @IsOptional()
  trainingRecordProperties?: TrainingRecordPropertiesDto;
}
