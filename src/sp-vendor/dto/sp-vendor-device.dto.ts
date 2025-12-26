import { IsString, IsOptional, IsNumber, IsInt, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AiMonitoringDevice } from 'src/database/models/ai-monitoring-device.model';
import { SmartMonitoringDevice, WorkerContext } from 'src/database/models/smart-monitoring-device.model';
import { CATEGORY_4S_IOT_DEVICE } from 'src/common/constants/category4s.constant';
import { BadRequestException } from '@nestjs/common';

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

  constructor(params?: { deviceSn?: string; deviceName?: string }) {
    if (params) {
      this.deviceSn = params.deviceSn ?? '';
      this.deviceName = params.deviceName ?? '';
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
    example: 182,
  })
  @Type(() => Number)
  @IsInt()
  machineType: number;

  @ApiProperty({
    description: 'Machine ID',
    example: '139209320',
  })
  @IsString()
  machineId: string;

  constructor(params?: { machineType?: number; machineId?: string }) {
    if (params) {
      this.machineType = params.machineType ?? 0;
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

  constructor(params?: {
    remark?: string;
    streamUrl?: string;
    locationDesc?: string;
  }) {
    if (params) {
      this.remark = params.remark;
      this.streamUrl = params.streamUrl;
      this.locationDesc = params.locationDesc;
    }
  }
}

/**
 * DTO for SP Vendor IoT device data item
 */
export class SpVendorIotDeviceDto {
  @ApiProperty({
    description: 'Category 4S Type Code',
    example: 'smart-monitoring-device',
  })
  @IsString()
  category4S: string;

  @ApiProperty({
    description: 'A unique Site ID defined by solution vendor as the key for corresponding site',
    example: '1693279120646',
  })
  @IsString()
  siteId: string;

  @ApiPropertyOptional({
    description: 'A unique site ID provided by CIC',
    example: 438493849,
  })
  @Type(() => Number)
  @IsNumber()
  @IsOptional()
  cicSiteId?: number;

  @ApiProperty({
    description: 'Push timestamp (ISO 8601)',
    example: '2025-01-06T14:40:16+08:00',
  })
  @IsString()
  pushAt: string;

  @ApiProperty({
    description: 'Device properties',
    type: SpVendorDevicePropertiesDto,
  })
  @ValidateNested()
  @Type(() => SpVendorDevicePropertiesDto)
  deviceProperties: SpVendorDevicePropertiesDto;

  @ApiPropertyOptional({
    description: 'Worker information',
    type: SpVendorWorkerDto,
  })
  @ValidateNested()
  @Type(() => SpVendorWorkerDto)
  @IsOptional()
  worker?: SpVendorWorkerDto;

  @ApiPropertyOptional({
    description: 'Machine properties',
    type: SpVendorMachinePropertiesDto,
  })
  @ValidateNested()
  @Type(() => SpVendorMachinePropertiesDto)
  @IsOptional()
  machineProperties?: SpVendorMachinePropertiesDto;

  @ApiPropertyOptional({
    description: 'Additional properties',
    type: SpVendorAdditionalPropertiesDto,
  })
  @ValidateNested()
  @Type(() => SpVendorAdditionalPropertiesDto)
  @IsOptional()
  additionalProperties?: SpVendorAdditionalPropertiesDto;

  constructor(params?: {
    category4S?: string;
    siteId?: string;
    cicSiteId?: number;
    pushAt?: string;
    deviceProperties?: SpVendorDevicePropertiesDto | { deviceSn?: string; deviceName?: string };
    machineProperties?: SpVendorMachinePropertiesDto | { machineType?: number; machineId?: string };
    worker?: SpVendorWorkerDto | { workerId?: string; workerName?: string; phone?: string };
    additionalProperties?:
      | SpVendorAdditionalPropertiesDto
      | { remark?: string; streamUrl?: string; locationDesc?: string };
  }) {
    if (params) {
      this.category4S = params.category4S ?? '';
      this.siteId = params.siteId ?? '';
      this.cicSiteId = params.cicSiteId;
      this.pushAt = params.pushAt ?? '';
      this.deviceProperties =
        params.deviceProperties instanceof SpVendorDevicePropertiesDto
          ? params.deviceProperties
          : new SpVendorDevicePropertiesDto(params.deviceProperties);
      this.machineProperties =
        params.machineProperties instanceof SpVendorMachinePropertiesDto
          ? params.machineProperties
          : params.machineProperties
            ? new SpVendorMachinePropertiesDto(params.machineProperties)
            : undefined;
      this.worker =
        params.worker instanceof SpVendorWorkerDto
          ? params.worker
          : params.worker
            ? new SpVendorWorkerDto(params.worker)
            : undefined;
      this.additionalProperties =
        params.additionalProperties instanceof SpVendorAdditionalPropertiesDto
          ? params.additionalProperties
          : params.additionalProperties
            ? new SpVendorAdditionalPropertiesDto(params.additionalProperties)
            : undefined;
    }
  }

  /**
   * Convert SP Vendor IoT Device to CMP Device based on category4S
   * @returns Partial<AiMonitoringDevice> for ai-monitoring category
   * @returns Partial<SmartMonitoringDevice> for smart-monitoring-device category
   * @throws BadRequestException for unsupported category4S values
   */
  toCMPDevice(): Partial<AiMonitoringDevice> | Partial<SmartMonitoringDevice> {
    const pushTime = new Date(this.pushAt);
    if (isNaN(pushTime.getTime())) {
      throw new BadRequestException('Invalid pushAt format. Must be ISO 8601');
    }

    if (this.category4S === CATEGORY_4S_IOT_DEVICE.AI_MONITORING) {
      return {
        siteId: this.siteId,
        cicSiteId: this.cicSiteId,
        deviceSn: this.deviceProperties.deviceSn,
        deviceName: this.deviceProperties.deviceName,
        machineId: this.machineProperties?.machineId ?? '',
        machineType: this.machineProperties?.machineType ?? 0,
        pushTime,
        metadata: this.additionalProperties
          ? {
              remark: this.additionalProperties.remark,
              streamUrl: this.additionalProperties.streamUrl,
              locationDesc: this.additionalProperties.locationDesc,
            }
          : undefined,
      } as Partial<AiMonitoringDevice>;
    }

    if (this.category4S === CATEGORY_4S_IOT_DEVICE.SMART_MONITORING_DEVICE) {
      if (!this.worker) {
        throw new BadRequestException(
          'Worker information is required for smart-monitoring-device category',
        );
      }

      const context: WorkerContext = {
        workerName: this.worker.workerName,
        phone: this.worker.phone,
      };

      return {
        siteId: this.siteId,
        cicSiteId: this.cicSiteId,
        deviceSn: this.deviceProperties.deviceSn,
        deviceName: this.deviceProperties.deviceName,
        pushTime,
        context,
      } as Partial<SmartMonitoringDevice>;
    }

    throw new BadRequestException(
      `Unsupported category4S: ${this.category4S}. Supported values: ${CATEGORY_4S_IOT_DEVICE.AI_MONITORING}, ${CATEGORY_4S_IOT_DEVICE.SMART_MONITORING_DEVICE}`,
    );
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
    type: [SpVendorIotDeviceDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SpVendorIotDeviceDto)
  list: SpVendorIotDeviceDto[];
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

