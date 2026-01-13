import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AiMonitoringDeviceMetadataDto } from './ai-monitoring-device-metadata.dto';
import { AiMonitoringMeasurementMetadataDto } from './ai-monitoring-measurement-metadata.dto';

export class AiMonitoringDeviceMeasurementSummaryDto {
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
  })
  pushTime: Date;

  @ApiPropertyOptional({
    description: 'Observed Time (ISO 8601) - when the measurement was actually observed',
    example: '2024-12-15T10:30:00Z',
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
 * Response DTO for a single AI Monitoring device
 */
export class AiMonitoringDeviceResponseDto {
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
    example: 'AIMON-SN-0001',
  })
  deviceSn: string;

  @ApiProperty({
    description: 'Device Name',
    example: 'AI Monitoring Camera 01',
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
    type: [AiMonitoringDeviceMeasurementSummaryDto],
  })
  measurements?: AiMonitoringDeviceMeasurementSummaryDto[];

  @ApiPropertyOptional({
    description: 'Optional metadata about the device',
    type: AiMonitoringDeviceMetadataDto,
  })
  metadata?: AiMonitoringDeviceMetadataDto;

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
 * Pagination data structure for AI Monitoring devices list
 */
export class AiMonitoringDevicesListDataDto {
  @ApiProperty({
    description: 'List of AI Monitoring devices',
    type: [AiMonitoringDeviceResponseDto],
  })
  data: AiMonitoringDeviceResponseDto[];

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
 * Full response DTO for AI Monitoring devices list endpoint
 */
export class AiMonitoringDevicesListResponseDto {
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
    type: AiMonitoringDevicesListDataDto,
  })
  data: AiMonitoringDevicesListDataDto;
}

