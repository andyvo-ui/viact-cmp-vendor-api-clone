import { IsString, IsOptional } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { AdditionalPropertiesDto } from './base-device-properties.dto';

/**
 * Extended Additional Properties for smart-monitoring-device
 */
export class SmartMonitoringAdditionalPropertiesDto extends AdditionalPropertiesDto {
  @ApiPropertyOptional({
    description: 'Image URL',
    example: 'https://xxxx.jpeg',
  })
  @IsString()
  @IsOptional()
  imageUrl?: string;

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

