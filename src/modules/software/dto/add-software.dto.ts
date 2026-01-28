import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNumber,
  IsOptional,
  IsNotEmpty,
  ValidateIf,
  ValidateNested,
  IsEnum,
  IsInt,
  IsUrl,
  Min,
  Max,
} from 'class-validator';
import { Type } from 'class-transformer';
import { UpsertEPermitDto } from '../../e-permit/dto/upsert-e-permit.dto';
import { UpsertDigitalTrackingDeviceDto } from '../../digital-tracking/dto/upsert.digital-tracking-device.param.dto';
import { PushVrTrainingSessionDto } from '../../vr-training/dto/push.vr-training-session.dto';
import { EPermitStatus } from '../../e-permit/enums/e-permit-status.enum';
import { EquipmentType } from '../../digital-tracking/enums/equipment-type.enum';
import { InspectionStatus } from '../../digital-tracking/enums/inspection-status.enum';
import { VoltageType } from '../../digital-tracking/enums/voltage.enum';
import { CertificateStatus } from '../../digital-tracking/enums/certificate-status.enum';
import { BadRequestException } from '@nestjs/common';

/**
 * E-Permit properties for software data
 */
export class EPermitPropertiesDto {
  @ApiProperty({
    description: 'E-permit ID - unique identifier for the permit',
    example: '8403438443',
  })
  @IsString()
  @IsNotEmpty()
  epermitId: string;

  @ApiProperty({
    description: 'E-permit Name',
    example: 'xxx e-permit 1',
  })
  @IsString()
  @IsNotEmpty()
  epermitName: string;

  @ApiProperty({
    description: 'PDF file URL',
    example: 'https://xxxxx.pdf',
  })
  @IsString()
  @IsNotEmpty()
  @IsUrl()
  epermitUrl: string;

  @ApiProperty({
    description:
      'Status: 1-Applied for, 2-Under approval, 3-Effective, 4-Cancelled, 5-Expired but not cancelled',
    example: 1,
  })
  @IsInt()
  @Min(1)
  @Max(5)
  epermitStatus: number;

  @ApiProperty({
    description: 'Expiration Time (ISO 8601)',
    example: '2025-01-10T00:00:01+08:00',
  })
  @IsString()
  @IsNotEmpty()
  expirationTime: string;

  @ApiProperty({
    description: 'Create Time (ISO 8601)',
    example: '2025-05-16T09:00:01+08:00',
  })
  @IsString()
  @IsNotEmpty()
  createTime: string;

  constructor(partial?: Partial<EPermitPropertiesDto>) {
    if (partial) {
      Object.assign(this, partial);
    }
  }
}

/**
 * Plant Tool Properties for software data
 * Based on plantToolProperties specification
 */
export class PlantToolPropertiesDto {
  @ApiProperty({
    description: 'Serial number of the device by solution vendor (e.g., SN123456)',
    example: '9125-0007',
  })
  @IsString()
  @IsNotEmpty()
  deviceSn: string;

  @ApiProperty({
    description: 'Status of the device',
    example: 1,
  })
  @IsInt()
  @IsNotEmpty()
  deviceStatus: number;

  @ApiProperty({
    description: 'Machine ID (e.g., M001)',
    example: '1504855704',
  })
  @IsString()
  @IsNotEmpty()
  machineId: string;

  @ApiPropertyOptional({
    description: 'Machine Type (refer to Machine Type Table)',
    example: 145,
    type: Number,
  })
  @IsInt()
  @IsOptional()
  machineType?: number;

  @ApiProperty({
    description: 'Equipment type: 1- Electrical tools, 2- Ladders, 3- LA, 4- LG, 5- Other',
    example: 1,
  })
  @IsEnum(EquipmentType)
  @IsNotEmpty()
  type: EquipmentType;

  @ApiProperty({
    description: 'Names of operators, comma-separated (e.g., John, Mike)',
    example: 'zhangsan,lisi',
  })
  @IsString()
  @IsNotEmpty()
  operators: string;

  @ApiProperty({
    description: 'Device entry date',
    example: '2025-05-16',
  })
  @IsString()
  @IsNotEmpty()
  entryDate: string;

  @ApiProperty({
    description: 'Departure date of the device',
    example: '2026-05-16',
  })
  @IsString()
  @IsNotEmpty()
  departureDate: string;

  @ApiProperty({
    description:
      'Device inspection status: 0-Pending inspection, 1-Inspection Passed, 2-Inspection failed',
    example: 1,
  })
  @IsEnum(InspectionStatus)
  @IsNotEmpty()
  checkStatus: InspectionStatus;

  @ApiProperty({
    description: 'Tool image URL',
    example: 'https://xxxx.jpeg',
  })
  @IsString()
  @IsNotEmpty()
  @IsUrl()
  imageUrl: string;

  @ApiProperty({
    description: 'Model of the device (e.g., Model Z1)',
    example: 'DGA402',
  })
  @IsString()
  @IsNotEmpty()
  model: string;

  @ApiProperty({
    description: 'Mechanical load limit',
    example: '27.82T',
  })
  @IsString()
  @IsNotEmpty()
  safeLoad: string;

  @ApiProperty({
    description: 'Brand of the device (e.g., BrandName)',
    example: 'Makita',
  })
  @IsString()
  @IsNotEmpty()
  brand: string;

  @ApiProperty({
    description: 'Voltage specification: 1-110V, 2-220V, 3-380V, 4-rechargeable',
    example: 2,
  })
  @IsEnum(VoltageType)
  @IsNotEmpty()
  voltage: VoltageType;

  @ApiProperty({
    description: 'Manufacturer name (e.g., Company Inc)',
    example: 'test manufacturer',
  })
  @IsString()
  @IsNotEmpty()
  manufacturer: string;

  @ApiProperty({
    description: 'Certificate Number',
    example: 'c0001',
  })
  @IsString()
  @IsNotEmpty()
  certificateNumber: string;

  @ApiProperty({
    description: 'Certificate Start Date',
    example: '2025-10-08',
  })
  @IsString()
  @IsNotEmpty()
  certificateStartDate: string;

  @ApiProperty({
    description: 'Certificate End Date',
    example: '2026-10-08',
  })
  @IsString()
  @IsNotEmpty()
  certificateEndDate: string;

  @ApiProperty({
    description:
      'Certificate status: 0-normal, 1-Expired, 2-Expires in 7 days, 3-Expires in 30 days, 4-Expires in half a year, 5-Expires in 1 year',
    example: 0,
  })
  @IsEnum(CertificateStatus)
  @IsNotEmpty()
  certificateStatus: CertificateStatus;

  @ApiProperty({
    description: 'Inspector ID',
    example: 4839480343,
  })
  @IsNumber()
  inspectorId: number;

  @ApiProperty({
    description: 'Inspector Name',
    example: 'kris',
  })
  @IsString()
  inspectorName: string;

  @ApiProperty({
    description: 'Manufacturer Date',
    example: '2025-04-08',
  })
  @IsString()
  @IsNotEmpty()
  manufactureDate: string;

  @ApiProperty({
    description: 'Creator Name',
    example: 'kris',
  })
  @IsString()
  @IsNotEmpty()
  creator: string;

  @ApiProperty({
    description: 'Create Time (ISO 8601)',
    example: '2025-05-16T09:00:01+08:00',
  })
  @IsString()
  @IsNotEmpty()
  createTime: string;

  constructor(partial?: Partial<PlantToolPropertiesDto>) {
    if (partial) {
      Object.assign(this, partial);
    }
  }
}

/**
 * VR Training properties for software data
 */
export class VrTrainingPropertiesDto {
  @ApiProperty({
    description: 'Training ID (process ID)',
    example: 'P49348934',
  })
  @IsString()
  @IsNotEmpty()
  trainingId: string;

  @ApiProperty({
    description: 'Training type (1- Quality and Technical Briefing, 2- Safety Training Briefing)',
    example: 2,
  })
  @IsNumber()
  @IsNotEmpty()
  trainingType: number;

  @ApiProperty({
    description: 'Training name (process name)',
    example: 'process 1',
  })
  @IsString()
  @IsNotEmpty()
  trainingName: string;

  @ApiProperty({
    description: 'Disclosing party (trainer name)',
    example: 'roman',
  })
  @IsString()
  @IsNotEmpty()
  disclosingParty: string;

  @ApiProperty({
    description: 'Disclosing recipients (array of names)',
    example: ['Jack', 'Iris', 'Micky'],
    type: [String],
  })
  @IsString({ each: true })
  @IsNotEmpty()
  disclosingRecipient: string[];

  constructor(partial?: Partial<VrTrainingPropertiesDto>) {
    if (partial) {
      Object.assign(this, partial);
    }
  }
}

export class SoftwareAdditionalPropertiesDto {
  @ApiPropertyOptional({
    description: 'Remark',
    example: 'this is a software additional properties',
  })
  @IsString()
  @IsOptional()
  remark?: string;
}

export class DigitalizedTrackingAdditionalPropertiesDto extends SoftwareAdditionalPropertiesDto {
  @ApiPropertyOptional({
    description: 'QR Code',
    example: '403483984',
  })
  @IsString()
  @IsOptional()
  qrCode?: string;

  @ApiPropertyOptional({
    description: 'Size',
    example: '10m',
  })
  @IsString()
  @IsOptional()
  size?: string;

  @ApiPropertyOptional({
    description: 'Location Description',
    example: 'The second floor 204',
  })
  @IsString()
  @IsOptional()
  locationDesc?: string;

  @ApiPropertyOptional({
    description: 'Operation Manual URL',
    example: 'https://example.com/operation-manual.pdf',
  })
  @IsString()
  @IsOptional()
  operationManual?: string;
}

/**
 * DTO for adding software data
 * API 5.2.1 Software-001 Add software related data
 */
export class AddSoftwareItemDto {
  @ApiProperty({
    description: 'Site ID - either siteId or cicSiteId is required',
    example: '1693279120646',
    required: false,
  })
  @IsString()
  @IsOptional()
  @ValidateIf((o) => !o.cicSiteId)
  siteId?: string;

  @ApiProperty({
    description: 'CIC Site ID - either siteId or cicSiteId is required',
    example: 4338493849,
    required: false,
  })
  @IsNumber()
  @IsOptional()
  @ValidateIf((o) => !o.siteId)
  cicSiteId?: number;

  @ApiPropertyOptional({
    description: 'E-Permit properties (required when category4S is e-permit)',
    type: EPermitPropertiesDto,
  })
  @ValidateNested()
  @Type(() => EPermitPropertiesDto)
  @IsOptional()
  epermitProperties?: EPermitPropertiesDto;

  @ApiPropertyOptional({
    description: 'Plant Tool properties (required when category4S is digitalised-tracking-system)',
    type: PlantToolPropertiesDto,
  })
  @ValidateNested()
  @Type(() => PlantToolPropertiesDto)
  @IsOptional()
  plantToolProperties?: PlantToolPropertiesDto;

  @ApiPropertyOptional({
    description: 'VR Training properties (required when category4S is vr-training)',
    type: VrTrainingPropertiesDto,
  })
  @ValidateNested()
  @Type(() => VrTrainingPropertiesDto)
  @IsOptional()
  trainingRecordProperties?: VrTrainingPropertiesDto;

  @ApiPropertyOptional({
    description: 'Software additional properties',
    type: SoftwareAdditionalPropertiesDto,
  })
  @ValidateNested()
  @Type(() => SoftwareAdditionalPropertiesDto)
  @IsOptional()
  additionalProperties?:
    | SoftwareAdditionalPropertiesDto
    | DigitalizedTrackingAdditionalPropertiesDto;

  constructor(params?: Partial<AddSoftwareItemDto>) {
    if (params) {
      this.siteId = params.siteId;
      this.cicSiteId = params.cicSiteId;
      this.epermitProperties =
        params.epermitProperties instanceof EPermitPropertiesDto
          ? params.epermitProperties
          : params.epermitProperties
            ? Object.assign(new EPermitPropertiesDto(), params.epermitProperties)
            : undefined;
      this.plantToolProperties =
        params.plantToolProperties instanceof PlantToolPropertiesDto
          ? params.plantToolProperties
          : params.plantToolProperties
            ? (Object.assign(
                new PlantToolPropertiesDto(),
                params.plantToolProperties,
              ) as PlantToolPropertiesDto)
            : undefined;
      this.trainingRecordProperties =
        params.trainingRecordProperties instanceof VrTrainingPropertiesDto
          ? params.trainingRecordProperties
          : params.trainingRecordProperties
            ? Object.assign(new VrTrainingPropertiesDto(), params.trainingRecordProperties)
            : undefined;
      this.additionalProperties =
        params.additionalProperties instanceof SoftwareAdditionalPropertiesDto
          ? params.additionalProperties
          : params.additionalProperties
            ? Object.assign(new SoftwareAdditionalPropertiesDto(), params.additionalProperties)
            : undefined;
    }
  }

  toEPermitDto(): UpsertEPermitDto {
    if (!this.epermitProperties) {
      throw new BadRequestException('epermitProperties is required for e-permit category');
    }
    return {
      ...this.epermitProperties,
      siteId: this.siteId,
      cicSiteId: this.cicSiteId,
      status: this.epermitProperties.epermitStatus,
      metadata: this.additionalProperties,
    };
  }

  toDigitalTrackingDto(): UpsertDigitalTrackingDeviceDto {
    if (!this.plantToolProperties) {
      throw new BadRequestException(
        'plantToolProperties is required for digitalised-tracking-system category',
      );
    }
    return {
      ...this.plantToolProperties,
      machineType: this.plantToolProperties.machineType?.toString(),
      siteId: this.siteId,
      cicSiteId: this.cicSiteId,
      status: this.plantToolProperties.deviceStatus,
      metadata: this.additionalProperties,
    };
  }

  toVrTrainingDto(): PushVrTrainingSessionDto {
    if (!this.trainingRecordProperties) {
      throw new BadRequestException(
        'trainingRecordProperties is required for vr-training category',
      );
    }
    return {
      ...this.trainingRecordProperties,
      siteId: this.siteId,
      cicSiteId: this.cicSiteId,
      processorName: this.trainingRecordProperties.disclosingParty,
      processObjs: this.trainingRecordProperties.disclosingRecipient.join(','),
      metadata: this.additionalProperties,
    };
  }
}
