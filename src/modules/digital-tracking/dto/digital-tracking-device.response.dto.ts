import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { EquipmentType } from '../enums/equipment-type.enum';
import { InspectionStatus } from '../enums/inspection-status.enum';
import { VoltageType } from '../enums/voltage.enum';
import { CertificateStatus } from '../enums/certificate-status.enum';
import { DigitalTrackingDeviceMetadataDto } from './digital-tracking-device-metadata.dto';

/**
 * Response DTO for a single Digital Tracking device
 * Used by CMP Digital Tracking device detail API
 */
export class DigitalTrackingDeviceResponseDto {
  @ApiProperty({
    description: 'Device ID',
    example: 1,
  })
  id: number;

  @ApiProperty({
    description: 'Site ID',
    example: 'XPC-CMP',
  })
  siteId: string;

  @ApiPropertyOptional({
    description: 'CIC Site ID',
    example: 1000000001,
  })
  cicSiteId?: number;

  @ApiProperty({
    description: 'Device Serial Number',
    example: '9125-0007',
  })
  deviceSn: string;

  @ApiProperty({
    description: 'Machine ID',
    example: '1504855704',
  })
  machineId: string;

  @ApiPropertyOptional({
    description: 'Machine Type (refer to Machine Type Table)',
    example: '145',
  })
  machineType?: string | null;

  @ApiProperty({
    description: 'Equipment type: 1- Electrical tools, 2- Ladders, 3- LA, 4- LG, 5- Other',
    example: EquipmentType.ELECTRICAL_TOOLS,
  })
  type: EquipmentType;

  @ApiProperty({
    description: 'Names of the operators of the machinery, separated by commas',
    example: 'zhangsan,lisi',
  })
  operators: string;

  @ApiProperty({
    description: 'Device entry date',
    example: '2025-05-16T00:00:00Z',
  })
  entryDate: Date;

  @ApiProperty({
    description: 'Departure date of the device',
    example: '2026-05-16T00:00:00Z',
  })
  departureDate: Date;

  @ApiProperty({
    description: 'Device status: 1-enabled, 0-disabled',
    example: 1,
  })
  status: number;

  @ApiProperty({
    description:
      'Inspection status: 0-Pending inspection, 1-Inspection Passed, 2-Inspection failed',
    example: InspectionStatus.INSPECTION_PASSED,
  })
  checkStatus: InspectionStatus;

  @ApiProperty({
    description: 'Tool image URL',
    example: 'https://xxxx.jpeg',
  })
  imageUrl: string;

  @ApiProperty({
    description: 'Device model',
    example: 'DGA402',
  })
  model: string;

  @ApiProperty({
    description: 'Mechanical load limit',
    example: '27.82T',
  })
  safeLoad: string;

  @ApiProperty({
    description: 'Brand',
    example: 'Makita',
  })
  brand: string;

  @ApiProperty({
    description: 'Voltage: 1-110V, 2-220V, 3-380V, 4-rechargeable',
    example: VoltageType.V220,
  })
  voltage: VoltageType;

  @ApiProperty({
    description: 'Manufacturer',
    example: 'test manufacturer',
  })
  manufacturer: string;

  @ApiProperty({
    description: 'Manufacturer Date',
    example: '2025-04-08T00:00:00Z',
  })
  manufacturerDate: Date;

  @ApiProperty({
    description: 'Certificate Number',
    example: 'c0001',
  })
  certificateNumber: string;

  @ApiProperty({
    description: 'Certificate Start Date',
    example: '2025-10-08T00:00:00Z',
  })
  certificateStartDate: Date;

  @ApiProperty({
    description: 'Certificate End Date',
    example: '2026-10-08T00:00:00Z',
  })
  certificateEndDate: Date;

  @ApiProperty({
    description:
      'Certificate status: 0-normal, 1-Expired, 2-Expires in 7 days, 3-Expires in 30 days, 4-Expires in half a year, 5-Expires in 1 year',
    example: CertificateStatus.NORMAL,
  })
  certificateStatus: CertificateStatus;

  @ApiProperty({
    description: 'Inspector ID',
    example: 4839480343,
  })
  inspectorId: number;

  @ApiProperty({
    description: 'Inspector Name',
    example: 'kris',
  })
  inspectorName: string;

  @ApiProperty({
    description: 'Creator Name',
    example: 'kris',
  })
  creator: string;

  @ApiProperty({
    description: 'Create Time (ISO 8601)',
    example: '2025-05-16T09:00:01+08:00',
  })
  createTime: Date;

  @ApiPropertyOptional({
    description: 'Optional metadata of the Digital Tracking device',
    type: DigitalTrackingDeviceMetadataDto,
  })
  metadata?: DigitalTrackingDeviceMetadataDto;

  @ApiProperty({
    description: 'Created timestamp',
    example: '2025-05-16T09:00:01+08:00',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Updated timestamp',
    example: '2025-05-16T09:00:01+08:00',
  })
  updatedAt: Date;
}

/**
 * Pagination data structure for Digital Tracking devices list
 */
export class DigitalTrackingDevicesListDataDto {
  @ApiProperty({
    description: 'List of Digital Tracking devices',
    type: [DigitalTrackingDeviceResponseDto],
  })
  data: DigitalTrackingDeviceResponseDto[];

  @ApiProperty({
    description: 'Total number of devices',
    example: 50,
  })
  total: number;

  @ApiProperty({
    description: 'Current page number',
    example: 1,
  })
  page: number;

  @ApiProperty({
    description: 'Number of items per page',
    example: 20,
  })
  pageSize: number;

  @ApiProperty({
    description: 'Total number of pages',
    example: 3,
  })
  totalPages: number;
}

/**
 * Full response DTO for Digital Tracking devices list endpoint
 */
export class DigitalTrackingDevicesListResponseDto {
  @ApiProperty({
    description: 'Response code',
    example: 10000,
  })
  code: number;

  @ApiProperty({
    description: 'Response message',
    example: 'success',
  })
  msg: string;

  @ApiProperty({
    description: 'Response data containing paginated devices list',
    type: DigitalTrackingDevicesListDataDto,
  })
  data: DigitalTrackingDevicesListDataDto;
}

/**
 * Standard API response wrapper for a single Digital Tracking device
 */
export class DigitalTrackingDeviceSingleResponseDto {
  @ApiProperty({
    description: 'Response code',
    example: 10000,
  })
  code: number;

  @ApiProperty({
    description: 'Response message',
    example: 'success',
  })
  msg: string;

  @ApiProperty({
    description: 'Response data containing a single Digital Tracking device',
    type: DigitalTrackingDeviceResponseDto,
  })
  data: DigitalTrackingDeviceResponseDto;
}

