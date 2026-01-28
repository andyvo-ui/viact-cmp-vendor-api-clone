import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNumber,
  IsOptional,
  ValidateNested,
  IsInt,
  IsUrl,
  Min,
  Max,
  IsEnum,
} from 'class-validator';
import { Type } from 'class-transformer';
import { InspectionStatus } from '../../digital-tracking/enums/inspection-status.enum';
import { CertificateStatus } from '../../digital-tracking/enums/certificate-status.enum';
import { DigitalizedTrackingAdditionalPropertiesDto, SoftwareAdditionalPropertiesDto } from './add-software.dto';

/**
 * E-Permit properties for updating software data
 */
export class UpdateEPermitPropertiesDto {
  @ApiPropertyOptional({
    description: 'E-permit Name',
    example: 'xxx e-permit 1',
  })
  @IsString()
  @IsOptional()
  epermitName?: string;

  @ApiPropertyOptional({
    description: 'PDF file URL',
    example: 'https://xxxxx.pdf',
  })
  @IsString()
  @IsUrl()
  @IsOptional()
  epermitUrl?: string;

  @ApiPropertyOptional({
    description: 'Status: 1-Applied for, 2-Under approval, 3-Effective, 4-Cancelled, 5-Expired but not cancelled',
    example: 1,
  })
  @IsInt()
  @Min(1)
  @Max(5)
  @IsOptional()
  epermitStatus?: number;

  @ApiPropertyOptional({
    description: 'Expiration Time (ISO 8601)',
    example: '2025-01-10T00:00:01+08:00',
  })
  @IsString()
  @IsOptional()
  expirationTime?: string;

  @ApiPropertyOptional({
    description: 'Create Time (ISO 8601)',
    example: '2025-05-16T09:00:01+08:00',
  })
  @IsString()
  @IsOptional()
  createTime?: string;
}

/**
 * Plant Tool Properties for updating software data
 */
export class UpdatePlantToolPropertiesDto {
  @ApiPropertyOptional({
    description: 'Serial number of the device by solution vendor (e.g., SN123456)',
    example: '9125-0007',
  })
  @IsString()
  @IsOptional()
  deviceSn?: string;

  @ApiPropertyOptional({
    description: 'Status of the device',
    example: 1,
  })
  @IsInt()
  @IsOptional()
  deviceStatus?: number;

  @ApiPropertyOptional({
    description: 'Machine ID (e.g., M001)',
    example: '1504855704',
  })
  @IsString()
  @IsOptional()
  machineId?: string;

  @ApiPropertyOptional({
    description: 'Machine Type (refer to Machine Type Table)',
    example: 145,
    type: Number,
  })
  @IsInt()
  @IsOptional()
  machineType?: number;

  @ApiPropertyOptional({
    description: 'Coded integer (e.g., 1 for Forklift) - Specific type of equipment',
    example: 1,
  })
  @IsInt()
  @IsOptional()
  type?: number;

  @ApiPropertyOptional({
    description: 'Names of operators, comma-separated (e.g., John, Mike)',
    example: 'zhangsan,lisi',
  })
  @IsString()
  @IsOptional()
  operators?: string;

  @ApiPropertyOptional({
    description: 'Device entry date',
    example: '2025-05-16',
  })
  @IsString()
  @IsOptional()
  entryDate?: string;

  @ApiPropertyOptional({
    description: 'Departure date of the device',
    example: '2026-05-16',
  })
  @IsString()
  @IsOptional()
  departureDate?: string;

  @ApiPropertyOptional({
    description: 'Device inspection status: 0-Pending inspection, 1-Inspection Passed, 2-Inspection failed',
    example: 1,
  })
  @IsInt()
  @IsOptional()
  checkStatus?: InspectionStatus;

  @ApiPropertyOptional({
    description: 'URL for the tool image',
    example: 'https://xxxx.jpeg',
  })
  @IsString()
  @IsUrl()
  @IsOptional()
  imageUrl?: string;

  @ApiPropertyOptional({
    description: 'Model of the device (e.g., Model Z1)',
    example: 'DGA402',
  })
  @IsString()
  @IsOptional()
  model?: string;

  @ApiPropertyOptional({
    description: 'Mechanical load limit',
    example: '27.82T',
  })
  @IsString()
  @IsOptional()
  safeLoad?: string;

  @ApiPropertyOptional({
    description: 'Brand of the device (e.g., BrandName)',
    example: 'Makita',
  })
  @IsString()
  @IsOptional()
  brand?: string;

  @ApiPropertyOptional({
    description: 'Voltage specification: 1-110V, 2-220V, 3-380V, 4-rechargeable',
    example: 2,
  })
  @IsInt()
  @IsOptional()
  voltage?: number;

  @ApiPropertyOptional({
    description: 'Manufacturer name (e.g., Company Inc)',
    example: 'test manufacturer',
  })
  @IsString()
  @IsOptional()
  manufacturer?: string;

  @ApiPropertyOptional({
    description: 'Manufacturer Date',
    example: '2025-04-08',
  })
  @IsString()
  @IsOptional()
  manufactureDate?: string;

  @ApiPropertyOptional({
    description: 'Certificate Number',
    example: 'c0001',
  })
  @IsString()
  @IsOptional()
  certificateNumber?: string;

  @ApiPropertyOptional({
    description: 'Certificate Start Date',
    example: '2025-10-08',
  })
  @IsString()
  @IsOptional()
  certificateStartDate?: string;

  @ApiPropertyOptional({
    description: 'Certificate End Date',
    example: '2026-10-08',
  })
  @IsString()
  @IsOptional()
  certificateEndDate?: string;

  @ApiPropertyOptional({
    description:
      'Certificate status: 0-normal, 1-Expired, 2-Expires in 7 days, 3-Expires in 30 days, 4-Expires in half a year, 5-Expires in 1 year',
    example: 0,
  })
  @IsEnum(CertificateStatus)
  @IsOptional()
  certificateStatus?: CertificateStatus;

  @ApiPropertyOptional({
    description: 'Inspector ID',
    example: 4839480343,
  })
  @IsNumber()
  @IsOptional()
  inspectorId?: number;

  @ApiPropertyOptional({
    description: 'Inspector Name',
    example: 'kris',
  })
  @IsString()
  @IsOptional()
  inspectorName?: string;

  @ApiPropertyOptional({
    description: 'Create Time (ISO 8601)',
    example: '2025-05-16T09:00:01+08:00',
  })
  @IsString()
  @IsOptional()
  createTime?: string;

  @ApiPropertyOptional({
    description: 'Creator Name',
    example: 'kris',
  })
  @IsString()
  @IsOptional()
  creator?: string;
}

/**
 * VR Training properties for updating software data
 */
export class UpdateVrTrainingPropertiesDto {
  @ApiPropertyOptional({
    description: 'Training type (1- Quality and Technical Briefing, 2- Safety Training Briefing)',
    example: 2,
  })
  @IsNumber()
  @IsOptional()
  trainingType?: number;

  @ApiPropertyOptional({
    description: 'Training name (process name)',
    example: 'process 1',
  })
  @IsString()
  @IsOptional()
  trainingName?: string;

  @ApiPropertyOptional({
    description: 'Disclosing party (trainer name)',
    example: 'roman',
  })
  @IsString()
  @IsOptional()
  disclosingParty?: string;

  @ApiPropertyOptional({
    description: 'Disclosing recipients (array of names)',
    example: ['Jack', 'Iris', 'Micky'],
    type: [String],
  })
  @IsString({ each: true })
  @IsOptional()
  disclosingRecipient?: string[];
}

/**
 * DTO for updating software data
 * API 5.2.2 Software-002 Update software related data
 */
export class UpdateSoftwareDto {
  @ApiPropertyOptional({
    description: 'Site ID - either siteId or cicSiteId is required',
    example: '1693279120646',
  })
  @IsString()
  @IsOptional()
  siteId?: string;

  @ApiPropertyOptional({
    description: 'CIC Site ID - either siteId or cicSiteId is required',
    example: 4338493849,
  })
  @IsNumber()
  @IsOptional()
  cicSiteId?: number;

  @ApiPropertyOptional({
    description: 'E-Permit properties (for e-permit category)',
    type: UpdateEPermitPropertiesDto,
  })
  @ValidateNested()
  @Type(() => UpdateEPermitPropertiesDto)
  @IsOptional()
  epermitProperties?: UpdateEPermitPropertiesDto;

  @ApiPropertyOptional({
    description: 'Plant Tool properties (for digitalised-tracking-system category)',
    type: UpdatePlantToolPropertiesDto,
  })
  @ValidateNested()
  @Type(() => UpdatePlantToolPropertiesDto)
  @IsOptional()
  plantToolProperties?: UpdatePlantToolPropertiesDto;

  @ApiPropertyOptional({
    description: 'VR Training properties (for vr-training category)',
    type: UpdateVrTrainingPropertiesDto,
  })
  @ValidateNested()
  @Type(() => UpdateVrTrainingPropertiesDto)
  @IsOptional()
  trainingRecordProperties?: UpdateVrTrainingPropertiesDto;

  @ApiPropertyOptional({
    description: 'Software additional properties',
    type: SoftwareAdditionalPropertiesDto,
  })
  @ValidateNested()
  @Type(() => SoftwareAdditionalPropertiesDto)
  @IsOptional()
  additionalProperties?: SoftwareAdditionalPropertiesDto
}

