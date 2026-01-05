import { IsString, IsNotEmpty, IsUrl, Matches, IsDateString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * DTO for updating alert media via cmp alert id
 */
export class UpdateAlertMediaDto {
  @ApiProperty({
    description: 'CMP Alert ID in format {category4S}-{id}',
    example: 'smart-monitoring-device-123',
  })
  @IsString()
  @IsNotEmpty()
  alertId: string;

  @ApiProperty({
    description: 'Push Time (ISO 8601)',
    example: '2025-01-01T19:00:02+08:00',
  })
  @IsDateString()
  @IsNotEmpty()
  pushTime: string;

  @ApiProperty({
    description: 'Video URL of alert (mp4/avi/wmv/rmvb)',
    example: 'https://xxxx.mp4',
  })
  @IsString()
  @IsNotEmpty()
  @IsUrl({}, { message: 'videoUrl must be a valid URL' })
  @Matches(/\.(mp4|avi|wmv|rmvb)(\?.*)?$/i, {
    message: 'videoUrl must be a valid URL ending with .mp4, .avi, .wmv, or .rmvb',
  })
  videoUrl: string;
}

