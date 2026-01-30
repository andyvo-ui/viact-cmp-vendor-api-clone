import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ScaffoldCouplerDeviceMeasurementSummaryDto {
  @ApiProperty({
    description: 'Measurement type (e.g., location, onlineStatus, battery)',
    example: 'battery',
  })
  measurementType: string;

  @ApiProperty({
    description:
      'The format to which the data needs to be converted (String, Number, Integer - case insensitive)',
    example: 'Number',
    enum: ['String', 'string', 'Number', 'number', 'Integer', 'integer'],
  })
  dataType: string;

  @ApiProperty({
    description:
      'Measurement value. The data is transmitted in string form and then converted by dataType',
    example: '85',
  })
  value: string;

  @ApiProperty({
    description: 'The unit of value',
    example: '%',
  })
  unit: string;

  @ApiProperty({
    description: 'Push Time (ISO 8601)',
    example: '2024-12-15T10:30:00Z',
  })
  pushTime: Date;

  @ApiPropertyOptional({
    description: 'Observed Time (ISO 8601) - when the measurement was actually observed',
    example: '2024-12-15T10:30:00Z',
  })
  observedAt?: Date;

  @ApiPropertyOptional({
    description: 'Optional measurement metadata',
  })
  metadata?: Record<string, unknown>;
}

/**
 * Response DTO for a single Scaffold Coupler device
 */
export class ScaffoldCouplerDeviceResponseDto {
  @ApiProperty({
    description: 'Device ID',
    example: 1,
  })
  id: number;

  @ApiPropertyOptional({
    description: 'Site ID',
    example: 'SITE-001',
  })
  siteId?: string;

  @ApiProperty({
    description: 'CIC Site ID',
    example: 1234567890,
  })
  cicSiteId: number;

  @ApiProperty({
    description: 'Device Serial Number',
    example: 'SCF-DEV-0001',
  })
  deviceSn: string;

  @ApiProperty({
    description: 'Device Name',
    example: 'Scaffold Coupler Device 01',
  })
  deviceName: string;

  @ApiProperty({
    description: 'Expiration Time (ISO 8601)',
    example: '2025-12-31T23:59:59Z',
  })
  expirationTime: string;

  @ApiProperty({
    description: 'Device Type: 1-binary, 2-qizai, 3-drawcord',
    example: 1,
    enum: [0, 1, 2, 3],
  })
  deviceType: number;

  @ApiProperty({
    description: 'Device orientation (east, south, west, north)',
    example: 'east',
  })
  direction: string;

  @ApiProperty({
    description: 'Location description',
    example: 'Building A, Floor 3, Room 301',
  })
  locationDesc: string;

  @ApiPropertyOptional({
    description:
      'Latest measurements for this device. Only one latest record is returned per unique measurementType. Measurement types include: location, onlineStatus, battery',
    type: [ScaffoldCouplerDeviceMeasurementSummaryDto],
    example: [
      {
        measurementType: 'battery',
        dataType: 'Number',
        value: '85',
        unit: '%',
        pushTime: '2024-12-15T10:30:00Z',
        observedAt: '2024-12-15T10:30:00Z',
        metadata: null,
      },
    ],
  })
  latestMeasurements?: ScaffoldCouplerDeviceMeasurementSummaryDto[];

  @ApiProperty({
    description: 'Created timestamp',
    example: '2024-12-15T10:30:00Z',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Updated timestamp',
    example: '2024-12-15T10:30:00Z',
  })
  updatedAt: Date;
}

/**
 * Pagination data structure for Scaffold Coupler devices list
 */
export class ScaffoldCouplerDevicesListDataDto {
  @ApiProperty({
    description: 'List of Scaffold Coupler devices',
    type: [ScaffoldCouplerDeviceResponseDto],
  })
  data: ScaffoldCouplerDeviceResponseDto[];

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
 * Full response DTO for Scaffold Coupler devices list endpoint
 */
export class ScaffoldCouplerDevicesListResponseDto {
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
    type: ScaffoldCouplerDevicesListDataDto,
  })
  data: ScaffoldCouplerDevicesListDataDto;
}

/**
 * Standard API response wrapper for a single Scaffold Coupler device
 * Used by CMP get-by-id endpoint
 */
export class ScaffoldCouplerDeviceSingleResponseDto {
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
    description: 'Response data containing a single Scaffold Coupler device',
    type: ScaffoldCouplerDeviceResponseDto,
  })
  data: ScaffoldCouplerDeviceResponseDto;
}
