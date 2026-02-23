import { IsString, IsNotEmpty, IsOptional, IsInt } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { LocationType } from 'src/modules/confined-space-monitoring/enums/location-type.enum';

/**
 * Device properties for PATCH device (update).
 * deviceName is required; other fields optional.
 */
export class UpdateDevicePropertiesDto {
  @ApiProperty({
    description: 'Device Name',
    example: 'ai-monitoring 001',
  })
  @IsString()
  @IsNotEmpty()
  deviceName: string;

  @ApiPropertyOptional({
    description: 'Device Serial Number (optional; deviceSn in path is authoritative)',
    example: 'SN-8655078237',
  })
  @IsString()
  @IsOptional()
  deviceSn?: string;

  @ApiPropertyOptional({
    description: 'Location Type: 1-GPS positioning, 2-Floor plan positioning',
    example: 1,
  })
  @IsInt()
  @IsOptional()
  locationType?: LocationType;
}
