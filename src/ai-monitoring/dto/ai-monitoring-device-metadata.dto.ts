import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

/**
 * DTO for optional AI Monitoring device metadata
 */
export class AiMonitoringDeviceMetadataDto {
  @ApiPropertyOptional({
    description: 'Remark',
    example: 'Installed at north gate',
  })
  @IsString()
  @IsOptional()
  remark?: string;

  @ApiPropertyOptional({
    description: 'Live stream URL (flv/rtsp/rtmp/hls)',
    example: 'rtsp://example.com/stream',
  })
  @IsString()
  @IsOptional()
  streamUrl?: string;

  @ApiPropertyOptional({
    description: 'Location description of device',
    example: 'Tower crane #2 - level 10',
  })
  @IsString()
  @IsOptional()
  locationDesc?: string;
}
