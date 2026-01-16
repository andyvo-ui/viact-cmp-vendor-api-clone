import { IsString, IsOptional, IsInt, Min, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { LockType } from '../enums/lock-type.enum';
import { LocationType } from '../enums/location-type.enum';
import { LockState } from '../enums/lock-state.enum';

/**
 * DTO for querying Lock & Key devices with filtering, search, sorting, and pagination
 */
export class QueryLockKeyDeviceDto {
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
    description: 'Search keyword to filter devices by deviceName or deviceSn. Performs partial match search across these fields.',
    example: 'LK-DEV-001',
    required: false,
  })
  @IsString()
  @IsOptional()
  keyword?: string;

  @ApiPropertyOptional({
    description: 'Filter by lock type. Allowed values: 1-WiFi Lock, 2-Bluetooth Lock, 3-4G Lock, 4-LoRa Lock, 5-Other Lock',
    example: 1,
    enum: LockType,
    required: false,
  })
  @Type(() => Number)
  @IsEnum(LockType)
  @IsOptional()
  lockType?: LockType;

  @ApiPropertyOptional({
    description: 'Filter by location type. Allowed values: 1-GPS positioning, 2-Floor plan positioning',
    example: 1,
    enum: LocationType,
    required: false,
  })
  @Type(() => Number)
  @IsEnum(LocationType)
  @IsOptional()
  locationType?: LocationType;

  @ApiPropertyOptional({
    description: 'Filter by device state. Allowed values: 1-Binding in progress (Normal use), 2-Disabled, 3-Idle (Available and idle)',
    example: 1,
    enum: LockState,
    required: false,
  })
  @Type(() => Number)
  @IsEnum(LockState)
  @IsOptional()
  blnState?: LockState;

  @ApiPropertyOptional({
    description: 'Field to sort by. Allowed values: createdAt, deviceName',
    example: 'createdAt',
    enum: ['createdAt', 'deviceName'],
    required: false,
  })
  @IsString()
  @IsEnum(['createdAt', 'deviceName'])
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
