import {
  IsString,
  IsOptional,
  IsNumber,
  IsInt,
  IsArray,
  ValidateNested,
  ValidateIf,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AiMonitoringDevice } from 'src/database/models/ai-monitoring-device.model';
import {
  SmartMonitoringDevice,
  WorkerContext,
} from 'src/database/models/smart-monitoring-device.model';
import { CATEGORY_4S, CATEGORY_4S_IOT_DEVICE } from 'src/common/constants/category4s.constant';
import { BadRequestException } from '@nestjs/common';
import { PushDeviceDto } from 'src/modules/devices/dto/push-device.dto';

/**
 * DTO for device properties
 */
export class SpVendorDevicePropertiesDto {
  @ApiProperty({
    description: 'Serial number of the device by solution vendor',
    example: 'SN3203920390239',
  })
  @IsString()
  deviceSn: string;

  @ApiProperty({
    description: 'Device name',
    example: 'watch 001',
  })
  @IsString()
  deviceName: string;

  @ApiProperty({
    description: 'Location Type: 1-GPS positioning, 2-Floor plan positioning',
    example: 1,
  })
  @IsInt()
  locationType: number;

  constructor(params?: {
    deviceSn: string;
    deviceName: string;
    locationType?: number;
    spaceName?: string;
  }) {
    if (params) {
      this.deviceSn = params.deviceSn;
      this.deviceName = params.deviceName;
      this.locationType = params.locationType;
    }
  }
}

/**
 * DTO for worker information
 */
export class SpVendorWorkerDto {
  @ApiProperty({
    description: 'Worker ID',
    example: 'worker-123',
  })
  @IsString()
  workerId: string;

  @ApiProperty({
    description: 'Worker name',
    example: 'John Doe',
  })
  @IsString()
  workerName: string;

  @ApiProperty({
    description: 'Worker phone number',
    example: '+85212345678',
  })
  @IsString()
  phone: string;

  constructor(params?: { workerId?: string; workerName?: string; phone?: string }) {
    if (params) {
      this.workerId = params.workerId ?? '';
      this.workerName = params.workerName ?? '';
      this.phone = params.phone ?? '';
    }
  }
}

/**
 * DTO for machine properties
 */
export class SpVendorMachinePropertiesDto {
  @ApiProperty({
    description: 'Machine Type',
    example: '182',
    type: String,
  })
  @IsString()
  machineType: string;

  @ApiProperty({
    description: 'Machine ID',
    example: '139209320',
  })
  @IsString()
  machineId: string;

  constructor(params?: { machineType?: string; machineId?: string }) {
    if (params) {
      this.machineType = params.machineType ?? '';
      this.machineId = params.machineId ?? '';
    }
  }
}

/**
 * DTO for additional properties
 */
export class SpVendorAdditionalPropertiesDto {
  @ApiPropertyOptional({
    description: 'Remark or notes about the device',
    example: 'this is a smart watch',
  })
  @IsString()
  @IsOptional()
  remark?: string;

  @ApiPropertyOptional({
    description: 'Stream URL for video streaming',
    example: 'https://example.com/stream',
  })
  @IsString()
  @IsOptional()
  streamUrl?: string;

  @ApiPropertyOptional({
    description: 'Location description',
    example: 'Building A, Floor 3',
  })
  @IsString()
  @IsOptional()
  locationDesc?: string;

  @ApiPropertyOptional({
    description: 'Location URL',
    example: 'https://xxxx.jpeg',
  })
  @IsString()
  @IsOptional()
  locationUrl?: string;

  @ApiPropertyOptional({
    description: 'Floor plan X-axis coordinate',
    example: '15',
  })
  @IsString()
  @IsOptional()
  planX?: string;

  @ApiPropertyOptional({
    description: 'Floor plan Y-axis coordinate',
    example: '30',
  })
  @IsString()
  @IsOptional()
  planY?: string;

  @ApiPropertyOptional({
    description: 'Longitude',
    example: 114.17722,
  })
  @IsNumber()
  @IsOptional()
  longitude?: number;

  @ApiPropertyOptional({
    description: 'Latitude',
    example: 22.32232,
  })
  @IsNumber()
  @IsOptional()
  latitude?: number;

  constructor(params?: {
    remark?: string;
    streamUrl?: string;
    locationDesc?: string;
    planX?: string;
    planY?: string;
    longitude?: number;
    latitude?: number;
  }) {
    if (params) {
      this.remark = params.remark;
      this.streamUrl = params.streamUrl;
      this.locationDesc = params.locationDesc;
      this.planX = params.planX;
      this.planY = params.planY;
      this.longitude = params.longitude;
      this.latitude = params.latitude;
    }
  }
}

/**
 * DTO for SP Vendor API response data
 */
export class SpVendorDevicesResponseDataDto {
  @ApiProperty({
    description: 'Total count of devices',
    example: 100,
  })
  @Type(() => Number)
  @IsInt()
  totalCount: number;

  @ApiProperty({
    description: 'Current page number',
    example: 1,
  })
  @Type(() => Number)
  @IsInt()
  pageNum: number;

  @ApiProperty({
    description: 'Number of items per page',
    example: 10,
  })
  @Type(() => Number)
  @IsInt()
  pageSize: number;

  @ApiProperty({
    description: 'List of devices',
    type: [PushDeviceDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PushDeviceDto)
  list: PushDeviceDto[];
}

/**
 * DTO for SP Vendor API response
 */
export class SpVendorDevicesResponseDto {
  @ApiProperty({
    description: 'Response code',
    example: 10000,
  })
  @Type(() => Number)
  @IsInt()
  code: number;

  @ApiProperty({
    description: 'Response message',
    example: 'success',
  })
  @IsString()
  msg: string;

  @ApiProperty({
    description: 'Response data',
    type: SpVendorDevicesResponseDataDto,
  })
  @ValidateNested()
  @Type(() => SpVendorDevicesResponseDataDto)
  data: SpVendorDevicesResponseDataDto;
}

export class SpVendorConfinedSpaceDevicePropertiesDto extends SpVendorDevicePropertiesDto {
  @ApiPropertyOptional({
    description: 'Space Name',
    example: 'space 1',
  })
  @IsString()
  @IsOptional()
  spaceName?: string;

  constructor(params?: { deviceSn: string; deviceName: string; spaceName?: string }) {
    super(params);
    this.spaceName = params?.spaceName;
  }
}

export class SpVendorLockKeyDevicePropertiesDto extends SpVendorDevicePropertiesDto {
  @ApiPropertyOptional({
    description: 'Lock Type',
    example: 2,
  })
  @IsInt()
  lockType?: number;

  @ApiPropertyOptional({
    description: 'Binding State: 1-Binding in progress, 2-Disabled, 3-Idle',
    example: 1,
  })
  @IsInt()
  blnState?: number;

  constructor(params?: {
    deviceSn: string;
    deviceName: string;
    lockType?: number;
    blnState?: number;
  }) {
    super(params);
    this.lockType = params.lockType;
    this.blnState = params.blnState;
  }
}
