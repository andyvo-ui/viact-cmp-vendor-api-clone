import { IsString, IsNotEmpty, IsOptional, IsNumber, ValidateIf } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * DTO for deleting device data from SP vendor
 * As per CIC SSSS API Framework 5.1.3 Device-003
 */
export class DeleteDeviceDto {
  @ApiProperty({
    description: 'Site ID (required if cicSiteId is not provided)',
    example: '1693279120646',
  })
  @IsString()
  @IsNotEmpty()
  @ValidateIf((o) => !o.cicSiteId)
  siteId?: string;

  @ApiPropertyOptional({
    description: 'CIC Site ID (required if siteId is not provided)',
    example: 438493849,
  })
  @IsNumber()
  @IsOptional()
  @ValidateIf((o) => !o.siteId)
  cicSiteId?: number;

  @ApiProperty({
    description: 'Device Serial Number',
    example: 'SN-8655078237',
  })
  @IsString()
  @IsNotEmpty()
  deviceSn: string;
}
