import { IsString, IsOptional, IsInt, Min, IsNumber, IsIn } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CATEGORY_4S_VALUES } from 'src/common/constants/category4s.constant';

/**
 * DTO for querying devices from SP Vendor API
 */
export class GetSpVendorDevicesDto {
  @ApiProperty({
    description: 'Category 4S Type Code',
    example: 'smart-monitoring-device',
    required: true,
    enum: CATEGORY_4S_VALUES,
  })
  @IsString()
  @IsIn(CATEGORY_4S_VALUES, {
    message: `category4S must be one of: ${CATEGORY_4S_VALUES.join(', ')}`,
  })
  category4S: string;

  @ApiProperty({
    description: 'A unique Site ID defined by solution vendor as the key for corresponding site',
    example: '1693279120646',
    required: true,
  })
  @IsString()
  siteId: string;

  @ApiPropertyOptional({
    description: 'A unique site ID provided by CIC, and it is recommended to include it for future data exchange',
    example: 438493849,
    required: false,
  })
  @Type(() => Number)
  @IsNumber()
  @IsOptional()
  cicSiteId?: number;

  @ApiPropertyOptional({
    description: 'Serial number of the device by solution vendor',
    example: 'SN3203920390239',
    required: false,
  })
  @IsString()
  @IsOptional()
  deviceSn?: string;

  @ApiPropertyOptional({
    description: 'Start Time of the time range for querying pushAt range for querying data (ISO 8601)',
    example: '2025-01-01T09:00:00+08:00',
    required: false,
  })
  @IsString()
  @IsOptional()
  startTime?: string;

  @ApiPropertyOptional({
    description: 'End Time for the time range for querying pushAt range for querying data (ISO 8601)',
    example: '2025-01-10T09:00:00+08:00',
    required: false,
  })
  @IsString()
  @IsOptional()
  endTime?: string;

  @ApiPropertyOptional({
    description: 'Page number',
    example: 1,
    default: 1,
    required: false,
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  pageNum?: number = 1;

  @ApiPropertyOptional({
    description: 'Number of items displayed per page',
    example: 10,
    default: 10,
    required: false,
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  pageSize?: number = 10;
}

