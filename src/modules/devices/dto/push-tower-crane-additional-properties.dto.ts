import { IsString, IsOptional } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { AdditionalPropertiesDto } from './base-device-properties.dto';

/**
 * Extended Additional Properties for tower-crane
 */
export class TowerCraneAdditionalPropertiesDto extends AdditionalPropertiesDto {
  @ApiPropertyOptional({
    description: 'Zone ID',
    example: '4390490324',
  })
  @IsString()
  @IsOptional()
  zoneId?: string;

  @ApiPropertyOptional({
    description: 'Coordinate System',
    example: 'WGS-84',
  })
  @IsString()
  @IsOptional()
  coordinateSystem?: string;
}

