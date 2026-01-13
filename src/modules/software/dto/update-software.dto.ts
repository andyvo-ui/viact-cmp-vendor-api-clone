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
} from 'class-validator';
import { Type } from 'class-transformer';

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
    description: 'Coded string (e.g., "1" for Loader, "2" for Crane) - Type of machine',
    example: '145',
    type: String,
  })
  @IsString()
  @IsOptional()
  machineType?: string;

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
    description: 'Device entry date and time - ISO 8601 format',
    example: '2023-11-19T12:00:00+08:00',
  })
  @IsString()
  @IsOptional()
  entryDate?: string;

  @ApiPropertyOptional({
    description: 'Device departure date and time - ISO 8601 format',
    example: '2023-11-19T12:00:00+08:00',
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
  checkStatus?: number;

  @ApiPropertyOptional({
    description: 'URL for the tool image',
    example: 'http://example.com/image.jpg',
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
}

