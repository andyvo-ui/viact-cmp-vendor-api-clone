import { IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

/**
 * DTO for optional metadata of Digital Tracking System device
 */
export class DigitalTrackingDeviceMetadataDto {
  @ApiPropertyOptional({
    description: 'QR code number',
    example: '403483984',
  })
  @IsString()
  @IsOptional()
  qrCode?: string;

  @ApiPropertyOptional({
    description: 'Size description',
    example: '10m',
  })
  @IsString()
  @IsOptional()
  size?: string;

  @ApiPropertyOptional({
    description: 'URL of the operation manual',
    example: 'https://xxxx.pdf',
  })
  @IsString()
  @IsOptional()
  operationManual?: string;

  @ApiPropertyOptional({
    description: 'Location description',
    example: 'The second floor 204',
  })
  @IsString()
  @IsOptional()
  locationDesc?: string;

  @ApiPropertyOptional({
    description: 'Remark',
    example: 'This is a registered power tool',
  })
  @IsString()
  @IsOptional()
  remark?: string;
}
