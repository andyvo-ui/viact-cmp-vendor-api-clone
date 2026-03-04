import { IsString, IsNotEmpty, IsOptional, IsNumber, IsInt, IsUrl } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { LocationType } from 'src/modules/confined-space-monitoring/enums/location-type.enum';

/**
 * Base DTO for device properties
 */
export class DevicePropertiesDto {
  @ApiProperty({
    description: 'Device Serial Number',
    example: 'SN-8655078237',
  })
  @IsString()
  @IsNotEmpty()
  deviceSn: string;

  @ApiProperty({
    description: 'Device Name',
    example: 'ai-monitoring 001',
  })
  @IsString()
  @IsNotEmpty()
  deviceName: string;

  @ApiPropertyOptional({
    description: 'Location Type: 1-GPS positioning, 2-Floor plan positioning',
    example: 1,
  })
  @IsInt()
  @IsOptional()
  locationType?: LocationType;
}

/**
 * Base DTO for machine properties
 */
export class MachinePropertiesDto {
  @ApiPropertyOptional({
    description: 'Machine Type',
    example: '182',
    type: String,
  })
  @IsString()
  @IsOptional()
  machineType?: string;

  @ApiPropertyOptional({
    description: 'Machine ID',
    example: '139209320',
  })
  @IsString()
  @IsOptional()
  machineId?: string;
}

/**
 * Base DTO for additional properties
 */
export class AdditionalPropertiesDto {
  @ApiPropertyOptional({
    description: 'Remark',
    example: 'this is ai-monitoring',
  })
  @IsString()
  @IsOptional()
  remark?: string;

  @ApiPropertyOptional({
    description: 'Stream URL',
    example: 'https://xxxx.flv',
  })
  @IsString()
  @IsOptional()
  @IsUrl(
    {
      require_tld: false,
    },
    { message: 'streamUrl must be a valid URL' },
  )
  streamUrl?: string;

  @ApiPropertyOptional({
    description: 'Location Description',
    example: 'the second floor',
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
  @IsUrl(
    {
      require_tld: false,
    },
    { message: 'locationUrl must be a valid URL' },
  )
  locationUrl?: string;

  @ApiPropertyOptional({
    description: 'Plan X coordinate',
    example: '15',
  })
  @IsString()
  @IsOptional()
  planX?: string;

  @ApiPropertyOptional({
    description: 'Plan Y coordinate',
    example: '30',
  })
  @IsString()
  @IsOptional()
  planY?: string;

  @ApiPropertyOptional({
    description: 'Longitude',
    example: '114.123456',
  })
  @IsString()
  @IsOptional()
  longitude?: string;

  @ApiPropertyOptional({
    description: 'Latitude',
    example: '22.123456',
  })
  @IsString()
  @IsOptional()
  latitude?: string;
}

