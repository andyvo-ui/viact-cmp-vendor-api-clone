import { IsString, IsOptional } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { AdditionalPropertiesDto } from './base-device-properties.dto';

/**
 * Extended Additional Properties for digitalized-tracking-system
 */
export class DigitalizedTrackingAdditionalPropertiesDto extends AdditionalPropertiesDto {
  @ApiPropertyOptional({
    description: 'QR Code',
    example: '403483984',
  })
  @IsString()
  @IsOptional()
  qrCode?: string;

  @ApiPropertyOptional({
    description: 'Size',
    example: '10m',
  })
  @IsString()
  @IsOptional()
  size?: string;

  @ApiPropertyOptional({
    description: 'Operation Manual URL',
    example: 'https://xxxx.pdf',
  })
  @IsString()
  @IsOptional()
  operationManual?: string;
}

