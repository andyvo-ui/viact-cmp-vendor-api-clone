import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SmartMonitoringDeviceMeasurementSummaryDto {
  @ApiProperty({
    description: 'Measurement type (e.g., heartRate, temperature, onlineStatus)',
    example: 'heartRate',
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
    example: '72',
  })
  value: string;

  @ApiProperty({
    description: 'The unit of value',
    example: 'bpm',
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
 * Response DTO for a single Smart Monitoring device
 */
export class SmartMonitoringDeviceResponseDto {
  @ApiProperty({
    description: 'Device ID',
    example: 1,
  })
  id: number;

  @ApiProperty({
    description: 'Site ID',
    example: 'SITE-001',
  })
  siteId: string;

  @ApiPropertyOptional({
    description: 'CIC Site ID',
    example: 1234567890,
  })
  cicSiteId?: number;

  @ApiProperty({
    description: 'Device Serial Number',
    example: 'SM-DEV-0001',
  })
  deviceSn: string;

  @ApiProperty({
    description: 'Device Name',
    example: 'Smart Monitoring Device 01',
  })
  deviceName: string;

  @ApiProperty({
    description: 'Push Time (ISO 8601)',
    example: '2024-12-15T10:30:00Z',
  })
  pushTime: Date;

  @ApiProperty({
    description: 'Worker context information',
  })
  context: {
    workerName: string;
    phone: string;
    workTrade?: string;
    ContractorID?: string;
    ContractorName?: string;
    Gender?: string;
    Age?: string;
  };

  @ApiPropertyOptional({
    description:
      'Latest measurements for this device. Only one latest record is returned per unique measurementType',
    type: [SmartMonitoringDeviceMeasurementSummaryDto],
  })
  latestMeasurements?: SmartMonitoringDeviceMeasurementSummaryDto[];

  @ApiPropertyOptional({
    description: 'Optional metadata about the device',
  })
  metadata?: {
    imageUrl?: string;
    zoneId?: string;
    coordinateSystem?: string;
    remark?: string;
  };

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
 * Pagination data structure for Smart Monitoring devices list
 */
export class SmartMonitoringDevicesListDataDto {
  @ApiProperty({
    description: 'List of Smart Monitoring devices',
    type: [SmartMonitoringDeviceResponseDto],
  })
  data: SmartMonitoringDeviceResponseDto[];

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
 * Full response DTO for Smart Monitoring devices list endpoint
 */
export class SmartMonitoringDevicesListResponseDto {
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
    type: SmartMonitoringDevicesListDataDto,
  })
  data: SmartMonitoringDevicesListDataDto;

  /**
   * Standard API response wrapper for a single Smart Monitoring device
   * Used by CMP get-by-deviceSn endpoint
   */
}

export class SmartMonitoringDeviceSingleResponseDto {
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
    description: 'Response data containing a single Smart Monitoring device',
    type: SmartMonitoringDeviceResponseDto,
  })
  data: SmartMonitoringDeviceResponseDto;
}
