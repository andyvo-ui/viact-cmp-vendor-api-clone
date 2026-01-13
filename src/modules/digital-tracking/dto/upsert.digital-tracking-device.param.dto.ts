import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  ValidateNested,
  ValidateIf,
  IsEnum,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { DigitalTrackingDeviceMetadataDto } from './digital-tracking-device-metadata.dto';
import { EquipmentType } from '../enums/equipment-type.enum';
import { InspectionStatus } from '../enums/inspection-status.enum';
import { VoltageType } from '../enums/voltage.enum';
import { CertificateStatus } from '../enums/certificate-status.enum';

/**
 * DTO for upserting (insert or update) a Digital Tracking System device
 * CIC 21.1SW-DTS-001 Push devices data
 */
export class UpsertDigitalTrackingDeviceDto {
  @ApiProperty({
    description: 'Site ID - either siteId or cicSiteId is required',
    example: '1706670103704',
    required: false,
  })
  @IsString()
  @IsOptional()
  @ValidateIf((o) => !o.cicSiteId)
  siteId?: string;

  @ApiPropertyOptional({
    description: 'CIC Site ID - either siteId or cicSiteId is required',
    example: 4338493849,
  })
  @IsNumber()
  @IsOptional()
  @ValidateIf((o) => !o.siteId)
  cicSiteId?: number;

  @ApiProperty({
    description: 'Device Serial Number',
    example: '9125-0007',
  })
  @IsString()
  @IsNotEmpty()
  deviceSn: string;

  @ApiProperty({
    description: 'Machine ID',
    example: '1504855704',
  })
  @IsString()
  @IsNotEmpty()
  machineId: string;

  @ApiPropertyOptional({
    description: 'Machine Type (refer to Machine Type Table)',
    example: '145',
    type: String,
  })
  @IsString()
  @IsOptional()
  machineType?: string;

  @ApiProperty({
    description: 'Equipment type: 1- Electrical tools, 2- Ladders, 3- LA, 4- LG, 5- Other',
    example: 1,
  })
  @IsEnum(EquipmentType)
  @IsNotEmpty()
  type: EquipmentType;

  @ApiProperty({
    description: 'Names of the operators of the machinery, separated by commas',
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
    description: 'Device status: 1-enabled, 0-disabled',
    example: 1,
  })
  @IsNumber()
  @IsNotEmpty()
  status: number;

  @ApiProperty({
    description:
      'Inspection status: 0-Pending inspection, 1-Inspection Passed, 2-Inspection failed',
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
  imageUrl: string;

  @ApiProperty({
    description: 'Device model',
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
    description: 'Brand',
    example: 'Makita',
  })
  @IsString()
  @IsNotEmpty()
  brand: string;

  @ApiProperty({
    description: 'Voltage: 1-110V, 2-220V, 3-380V, 4-rechargeable',
    example: 2,
  })
  @IsEnum(VoltageType)
  @IsNotEmpty()
  voltage: VoltageType;

  @ApiProperty({
    description: 'Manufacturer',
    example: 'test manufacturer',
  })
  @IsString()
  @IsNotEmpty()
  manufacturer: string;

  @ApiProperty({
    description: 'Manufacturer Date',
    example: '2025-04-08',
  })
  @IsString()
  @IsNotEmpty()
  manufacturerDate: string;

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
  @IsNotEmpty()
  inspectorId: number;

  @ApiProperty({
    description: 'Inspector Name',
    example: 'kris',
  })
  @IsString()
  @IsNotEmpty()
  inspectorName: string;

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

  @ApiPropertyOptional({
    description: 'Optional metadata',
    type: DigitalTrackingDeviceMetadataDto,
  })
  @ValidateNested()
  @Type(() => DigitalTrackingDeviceMetadataDto)
  @IsOptional()
  metadata?: DigitalTrackingDeviceMetadataDto;
}
