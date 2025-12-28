import { IsString, IsNotEmpty, IsOptional, IsNumber } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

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
}

/**
 * Base DTO for machine properties
 */
export class MachinePropertiesDto {
  @ApiPropertyOptional({
    description: 'Machine Type',
    example: 182,
  })
  @IsNumber()
  @IsOptional()
  machineType?: number;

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
}

