import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsBoolean, IsOptional, IsString } from 'class-validator';

/**
 * Query params for CMP 3D map devices endpoint.
 *
 * Notes:
 * - Site scoping is derived from authenticated user (siteId / cicSiteId),
 *   consistent with other CMP controllers.
 * - This DTO only carries filters that are independent of user context.
 */
export class GetMapDevicesQueryDto {
  @ApiPropertyOptional({
    description:
      'Filter by one or more category4S values. If omitted, return all device categories for the current site.',
    type: String,
    isArray: true,
    example: ['smart-monitoring-device', 'tower-crane'],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  category4SList?: string[];

  @ApiPropertyOptional({
    description:
      'Filter by raw onlineStatus value as stored in DB (for example: \"true\", \"false\", \"idle\"). No normalization is applied.',
    type: String,
    example: 'true',
  })
  @IsOptional()
  @IsString()
  onlineStatus?: string;

  @ApiPropertyOptional({
    description:
      'If true, only return devices that have some resolved location information (coordinates, plan position, or zone).',
  })
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  hasLocation?: boolean;

  @ApiPropertyOptional({
    description:
      'Keyword search applied to device name and serial number. Matching is case-insensitive and uses substring search.',
    example: 'Crane 01',
  })
  @IsOptional()
  @IsString()
  keyword?: string;
}

