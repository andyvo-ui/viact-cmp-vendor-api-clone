import { IsString, IsOptional, IsInt, Min, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * DTO for querying Digital Tracking devices with filtering, search, sorting, and pagination
 * Used by CMP Digital Tracking device list API
 */
export class QueryDigitalTrackingDeviceDto {
  @ApiProperty({
    description: 'Page number for pagination',
    example: 1,
    default: 1,
    required: false,
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  page?: number = 1;

  @ApiProperty({
    description: 'Number of items per page',
    example: 20,
    default: 20,
    required: false,
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  pageSize?: number = 20;

  @ApiPropertyOptional({
    description:
      'Search keyword to filter devices by deviceSn, machineId, model or brand. Performs partial match search across these fields.',
    example: '9125-0007',
    required: false,
  })
  @IsString()
  @IsOptional()
  keyword?: string;

  @ApiPropertyOptional({
    description: 'Filter by device status. 1-enabled, 0-disabled',
    example: 1,
    enum: [0, 1],
    required: false,
  })
  @Type(() => Number)
  @IsEnum([0, 1])
  @IsOptional()
  status?: number;

  @ApiPropertyOptional({
    description:
      'Filter by certificate status: 0-normal, 1-Expired, 2-Expires in 7 days, 3-Expires in 30 days, 4-Expires in half a year, 5-Expires in 1 year',
    example: 0,
    enum: [0, 1, 2, 3, 4, 5],
    required: false,
  })
  @Type(() => Number)
  @IsEnum([0, 1, 2, 3, 4, 5])
  @IsOptional()
  certificateStatus?: number;

  @ApiPropertyOptional({
    description:
      'Field to sort by. Allowed values: createdAt, entryDate, departureDate, manufacturerDate, createTime, deviceSn, machineId, model, brand, voltage, manufacturer, certificateNumber, certificateStartDate, certificateEndDate, certificateStatus, inspectorId, inspectorName, creator',
    example: 'createdAt',
    enum: [
      'createdAt',
      'entryDate',
      'departureDate',
      'manufacturerDate',
      'createTime',
      'deviceSn',
      'machineId',
      'model',
      'brand',
      'voltage',
      'manufacturer',
      'certificateNumber',
      'certificateStartDate',
      'certificateEndDate',
      'certificateStatus',
      'inspectorId',
      'inspectorName',
      'creator',
    ],
    required: false,
  })
  @IsString()
  @IsEnum([
    'createdAt',
    'entryDate',
    'departureDate',
    'manufacturerDate',
    'createTime',
    'deviceSn',
    'machineId',
    'model',
    'brand',
    'voltage',
    'manufacturer',
    'certificateNumber',
    'certificateStartDate',
    'certificateEndDate',
    'certificateStatus',
    'inspectorId',
    'inspectorName',
    'creator',
  ])
  @IsOptional()
  sortBy?: string;

  @ApiPropertyOptional({
    description: 'Sort order. ASC for ascending, DESC for descending',
    example: 'DESC',
    enum: ['ASC', 'DESC'],
    default: 'DESC',
    required: false,
  })
  @IsString()
  @IsEnum(['ASC', 'DESC'])
  @IsOptional()
  sortOrder?: 'ASC' | 'DESC' = 'DESC';
}

