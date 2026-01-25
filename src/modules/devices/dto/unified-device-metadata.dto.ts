import { IsString, IsOptional } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

/**
 * Metadata DTO for Unified devices (others category)
 */
export class UnifiedDeviceMetadataDto {
  @ApiPropertyOptional({
    description: 'Remark',
    example: 'this is a unified device',
  })
  @IsString()
  @IsOptional()
  remark?: string;
}
