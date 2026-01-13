import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * Metadata structure for Mobile Plant device (reuses AI Monitoring structure)
 */
export class MobilePlantDeviceMetadataDto {
  [key: string]: any;
}

/**
 * Measurement summary DTO for Mobile Plant devices
 */
export class MobilePlantDeviceMeasurementSummaryDto {
  @ApiProperty({
    description: 'Measurement type (e.g., engineTemp, speed, fuelLevel)',
    example: 'engineTemp',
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
    example: '85.5',
  })
  value: string;

  @ApiProperty({
    description: 'The unit of value',
    example: 'Cel',
  })
  unit: string;

  @ApiProperty({
    description: 'Push Time (ISO 8601)',
    example: '2024-12-15T10:30:00Z',
    format: 'date-time',
  })
  pushTime: Date;

  @ApiPropertyOptional({
    description: 'Observed Time (ISO 8601) - when the measurement was actually observed',
    example: '2024-12-15T10:30:00Z',
    format: 'date-time',
  })
  observedAt?: Date;

  @ApiPropertyOptional({
    description: 'Optional measurement metadata',
    type: Object,
  })
  metadata?: Record<string, unknown>;
}

/**
 * Response DTO for a single Mobile Plant device
 */
export class MobilePlantDeviceResponseDto {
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
    example: 'MP-SN-0001',
  })
  deviceSn: string;

  @ApiProperty({
    description: 'Device Name',
    example: 'Mobile Plant Device 01',
  })
  deviceName: string;

  @ApiProperty({
    description: 'Machine ID',
    example: 'MACHINE-001',
  })
  machineId: string;

  @ApiPropertyOptional({
    description: 'Machine Type',
    example: '1',
    type: String,
  })
  machineType?: string;

  @ApiProperty({
    description: 'Push Time (ISO 8601)',
    example: '2024-12-15T10:30:00Z',
  })
  pushTime: Date;

  @ApiPropertyOptional({
    description:
      'Latest measurements for this device. Only one latest record is returned per unique measurementType',
    type: [MobilePlantDeviceMeasurementSummaryDto],
  })
  latestMeasurements?: MobilePlantDeviceMeasurementSummaryDto[];

  @ApiPropertyOptional({
    description: 'Optional metadata about the device',
    type: MobilePlantDeviceMetadataDto,
  })
  metadata?: MobilePlantDeviceMetadataDto;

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
 * Pagination data structure for Mobile Plant devices list
 */
export class MobilePlantDevicesListDataDto {
  @ApiProperty({
    description: 'List of Mobile Plant devices',
    type: [MobilePlantDeviceResponseDto],
  })
  data: MobilePlantDeviceResponseDto[];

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
 * Full response DTO for Mobile Plant devices list endpoint
 */
export class MobilePlantDevicesListResponseDto {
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
    type: MobilePlantDevicesListDataDto,
  })
  data: MobilePlantDevicesListDataDto;
}
