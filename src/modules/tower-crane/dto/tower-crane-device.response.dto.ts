import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AiMonitoringDeviceMetadataDto } from '../../ai-monitoring/dto/ai-monitoring-device-metadata.dto';
import { AiMonitoringMeasurementMetadataDto } from '../../ai-monitoring/dto/ai-monitoring-measurement-metadata.dto';

/**
 * Measurement summary DTO for Tower Crane devices
 */
export class TowerCraneDeviceMeasurementSummaryDto {
  @ApiProperty({
    description: 'Measurement type (e.g., location, onlineStatus, workingStatus)',
    example: 'location',
  })
  measurementType: string;

  @ApiProperty({
    description:
      'The format to which the data needs to be converted (String, Number, Integer - case insensitive)',
    example: 'String',
    enum: ['String', 'string', 'Number', 'number', 'Integer', 'integer'],
  })
  dataType: string;

  @ApiProperty({
    description:
      'Measurement value. The data is transmitted in string form and then converted by dataType',
    example: '22.3456, 114.1234',
  })
  value: string;

  @ApiProperty({
    description: 'The unit of value',
    example: 'degree',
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
    description: 'Optional measurement metadata (coordinateSystem, zoneId)',
    type: AiMonitoringMeasurementMetadataDto,
  })
  metadata?: AiMonitoringMeasurementMetadataDto;

  @ApiPropertyOptional({
    description: 'Whether this is an additional measurement',
    example: false,
  })
  isAdditionalMeasurement?: boolean;
}

/**
 * Response DTO for a single Tower Crane device
 */
export class TowerCraneDeviceResponseDto {
  @ApiProperty({
    description: 'Device ID',
    example: 1,
    type: Number,
  })
  id: number;

  @ApiProperty({
    description: 'Site ID',
    example: 'SITE-001',
    type: String,
  })
  siteId: string;

  @ApiPropertyOptional({
    description: 'CIC Site ID',
    example: 1234567890,
    type: Number,
  })
  cicSiteId?: number;

  @ApiProperty({
    description: 'Device Serial Number',
    example: 'TC-DEV-0001',
    type: String,
  })
  deviceSn: string;

  @ApiProperty({
    description: 'Device Name',
    example: 'Tower Crane 01',
    type: String,
  })
  deviceName: string;

  @ApiProperty({
    description: 'Machine ID',
    example: 'MACHINE-001',
    type: String,
  })
  machineId: string;

  @ApiPropertyOptional({
    description: 'Machine Type',
    example: '182',
    type: String,
  })
  machineType?: string;

  @ApiProperty({
    description: 'Push Time (ISO 8601)',
    example: '2024-12-15T10:30:00Z',
    format: 'date-time',
  })
  pushTime: Date;

  @ApiPropertyOptional({
    description:
      'Latest measurements for this device. Only one latest record is returned per unique measurementType',
    type: [TowerCraneDeviceMeasurementSummaryDto],
  })
  measurements?: TowerCraneDeviceMeasurementSummaryDto[];

  @ApiPropertyOptional({
    description: 'Optional metadata about the device',
    type: AiMonitoringDeviceMetadataDto,
  })
  metadata?: AiMonitoringDeviceMetadataDto;

  @ApiProperty({
    description: 'Created timestamp',
    example: '2024-12-15T10:30:00Z',
    format: 'date-time',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Updated timestamp',
    example: '2024-12-15T10:30:00Z',
    format: 'date-time',
  })
  updatedAt: Date;
}

/**
 * Pagination data structure for Tower Crane devices list
 */
export class TowerCraneDevicesListDataDto {
  @ApiProperty({
    description: 'List of Tower Crane devices',
    type: [TowerCraneDeviceResponseDto],
  })
  data: TowerCraneDeviceResponseDto[];

  @ApiProperty({
    description: 'Total number of devices',
    example: 50,
    type: Number,
  })
  total: number;

  @ApiProperty({
    description: 'Current page number',
    example: 1,
    type: Number,
  })
  page: number;

  @ApiProperty({
    description: 'Number of items per page',
    example: 20,
    type: Number,
  })
  pageSize: number;

  @ApiProperty({
    description: 'Total number of pages',
    example: 3,
    type: Number,
  })
  totalPages: number;
}

/**
 * Full response DTO for Tower Crane devices list endpoint
 */
export class TowerCraneDevicesListResponseDto {
  @ApiProperty({
    description: 'Response code',
    example: 10000,
    type: Number,
  })
  code: number;

  @ApiProperty({
    description: 'Response message',
    example: 'success',
    type: String,
  })
  msg: string;

  @ApiProperty({
    description: 'Response data containing paginated devices list',
    type: TowerCraneDevicesListDataDto,
  })
  data: TowerCraneDevicesListDataDto;
}
