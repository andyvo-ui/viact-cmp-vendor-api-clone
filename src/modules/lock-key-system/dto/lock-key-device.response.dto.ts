import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class LockKeyDeviceMeasurementSummaryDto {
  @ApiProperty({
    description: 'Measurement type (e.g., gsmSignal, battery, event, onlineStatus)',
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
 * Response DTO for a single Lock & Key device
 */
export class LockKeyDeviceResponseDto {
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
    example: 'LK-DEV-0001',
  })
  deviceSn: string;

  @ApiProperty({
    description: 'Device Name',
    example: 'Lock & Key Device 01',
  })
  deviceName: string;

  @ApiProperty({
    description: 'Lock Type: 1-WiFi Lock, 2-Bluetooth Lock, 3-4G Lock, 4-LoRa Lock, 5-Other Lock',
    example: 1,
    enum: [1, 2, 3, 4, 5],
  })
  lockType: number;

  @ApiProperty({
    description: 'Device State: 1-Binding in progress (Normal use), 2-Disabled, 3-Idle (Available and idle)',
    example: 1,
    enum: [1, 2, 3],
  })
  blnState: number;

  @ApiProperty({
    description: 'Location Type: 1-GPS positioning, 2-Floor plan positioning',
    example: 1,
    enum: [1, 2],
  })
  locationType: number;

  @ApiPropertyOptional({
    description:
      'Latest measurements for this device. Only one latest record is returned per unique measurementType. Measurement types include: gsmSignal, battery, event, onlineStatus',
    type: [LockKeyDeviceMeasurementSummaryDto],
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
  latestMeasurements?: LockKeyDeviceMeasurementSummaryDto[];

  @ApiPropertyOptional({
    description: 'Optional metadata about the device (locationUrl, planX, planY, longitude, latitude, locationDesc)',
    example: {
      locationUrl: 'https://example.com/floor-plan.jpg',
      planX: 100.5,
      planY: 200.3,
      longitude: 114.1694,
      latitude: 22.3193,
      locationDesc: 'Building A, Floor 3, Room 301',
    },
  })
  metadata?: {
    locationUrl?: string;
    planX?: number;
    planY?: number;
    longitude?: number;
    latitude?: number;
    locationDesc?: string;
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
 * Pagination data structure for Lock & Key devices list
 */
export class LockKeyDevicesListDataDto {
  @ApiProperty({
    description: 'List of Lock & Key devices',
    type: [LockKeyDeviceResponseDto],
  })
  data: LockKeyDeviceResponseDto[];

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
 * Full response DTO for Lock & Key devices list endpoint
 */
export class LockKeyDevicesListResponseDto {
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
    type: LockKeyDevicesListDataDto,
  })
  data: LockKeyDevicesListDataDto;
}

/**
 * Standard API response wrapper for a single Lock & Key device
 * Used by CMP get-by-deviceSn endpoint
 */
export class LockKeyDeviceSingleResponseDto {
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
    description: 'Response data containing a single Lock & Key device',
    type: LockKeyDeviceResponseDto,
  })
  data: LockKeyDeviceResponseDto;
}
