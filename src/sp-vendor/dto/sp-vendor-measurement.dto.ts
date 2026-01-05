import { IsString, IsOptional, IsNumber, IsInt, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * DTO for measurement field
 */
export class SpVendorMeasurementFieldDto {
  @ApiProperty({
    description: 'Type of measurement',
    example: 'heartRate',
  })
  @IsString()
  metricType: string;

  @ApiProperty({
    description: 'The format of measurement value',
    example: 'number',
    enum: ['string', 'number', 'integer', 'object', 'boolean'],
  })
  @IsString()
  dataType: string;

  @ApiProperty({
    description: 'Measurement value',
    example: 120,
  })
  value: any;

  @ApiPropertyOptional({
    description: 'The unit of measurement value',
    example: '/min',
  })
  @IsString()
  @IsOptional()
  unit?: string;

  @ApiProperty({
    description: 'Observed Time (ISO 8601)',
    example: '2025-01-06T10:30:00+08:00',
  })
  @IsString()
  observedAt: string;

  constructor(params?: {
    metricType?: string;
    dataType?: string;
    value?: any;
    unit?: string;
    observedAt?: string;
  }) {
    if (params) {
      this.metricType = params.metricType ?? '';
      this.dataType = params.dataType ?? '';
      this.value = params.value;
      this.unit = params.unit;
      this.observedAt = params.observedAt ?? '';
    }
  }
}

/**
 * DTO for additional properties
 */
export class SpVendorMeasurementAdditionalPropertiesDto {
  @ApiPropertyOptional({
    description: 'Photo of the work in URL Format: jpeg',
    example: 'https://xxxx.jpeg',
  })
  @IsString()
  @IsOptional()
  imageUrl?: string;

  @ApiPropertyOptional({
    description: "Worker's region ID or zone ID of the hazard source",
    example: '4390490324',
  })
  @IsString()
  @IsOptional()
  zoneId?: string;

  @ApiPropertyOptional({
    description: 'Coordinate system',
    example: 'WGS-84',
    enum: ['WGS-84', 'HK1980'],
  })
  @IsString()
  @IsOptional()
  coordinateSystem?: string;

  constructor(params?: {
    imageUrl?: string;
    zoneId?: string;
    coordinateSystem?: string;
  }) {
    if (params) {
      this.imageUrl = params.imageUrl;
      this.zoneId = params.zoneId;
      this.coordinateSystem = params.coordinateSystem;
    }
  }
}

/**
 * DTO for SP Vendor measurement data item
 */
export class SpVendorMeasurementDto {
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
    description: 'Serial number of the device by solution vendor',
    example: 'ac0003a0550',
  })
  @IsString()
  deviceSn: string;

  @ApiProperty({
    description: 'Means the data push time (ISO 8601)',
    example: '2025-01-06T10:30:00+08:00',
  })
  @IsString()
  pushAt: string;

  @ApiProperty({
    description: 'Array of measurements',
    type: [SpVendorMeasurementFieldDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SpVendorMeasurementFieldDto)
  measurements: SpVendorMeasurementFieldDto[];

  @ApiPropertyOptional({
    description: 'Additional measurements',
    type: [SpVendorMeasurementFieldDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SpVendorMeasurementFieldDto)
  @IsOptional()
  additionalMeasurements?: SpVendorMeasurementFieldDto[];

  @ApiPropertyOptional({
    description: 'Additional properties',
    type: SpVendorMeasurementAdditionalPropertiesDto,
  })
  @ValidateNested()
  @Type(() => SpVendorMeasurementAdditionalPropertiesDto)
  @IsOptional()
  additionalProperties?: SpVendorMeasurementAdditionalPropertiesDto;

  constructor(params?: {
    category4S?: string;
    siteId?: string;
    cicSiteId?: number;
    deviceSn?: string;
    pushAt?: string;
    measurements?: SpVendorMeasurementFieldDto[];
    additionalMeasurements?: SpVendorMeasurementFieldDto[];
    additionalProperties?: SpVendorMeasurementAdditionalPropertiesDto;
  }) {
    if (params) {
      this.category4S = params.category4S ?? '';
      this.siteId = params.siteId ?? '';
      this.cicSiteId = params.cicSiteId;
      this.deviceSn = params.deviceSn ?? '';
      this.pushAt = params.pushAt ?? '';
      this.measurements = params.measurements ?? [];
      this.additionalMeasurements = params.additionalMeasurements;
      this.additionalProperties =
        params.additionalProperties instanceof SpVendorMeasurementAdditionalPropertiesDto
          ? params.additionalProperties
          : params.additionalProperties
            ? new SpVendorMeasurementAdditionalPropertiesDto(params.additionalProperties)
            : undefined;
    }
  }
}

/**
 * DTO for SP Vendor measurements API response data
 */
export class SpVendorMeasurementsResponseDataDto {
  @ApiProperty({
    description: 'Total count of measurements',
    example: 215,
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
    description: 'List of measurements sorted in descending order by pushAt by default',
    type: [SpVendorMeasurementDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SpVendorMeasurementDto)
  list: SpVendorMeasurementDto[];
}

/**
 * DTO for SP Vendor measurements API response
 */
export class SpVendorMeasurementsResponseDto {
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
    type: SpVendorMeasurementsResponseDataDto,
  })
  @ValidateNested()
  @Type(() => SpVendorMeasurementsResponseDataDto)
  data: SpVendorMeasurementsResponseDataDto;
}

