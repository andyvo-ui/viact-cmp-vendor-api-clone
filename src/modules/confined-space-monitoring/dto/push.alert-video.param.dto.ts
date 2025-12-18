import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * DTO for pushing alert video URL
 * CIC 18.4HW-GD-004 Push alert video info
 */
export class PushAlertVideoDto {
  @ApiProperty({
    description: 'Unique Alert ID',
    example: '40384093843',
  })
  @IsString()
  @IsNotEmpty()
  alertId: string;

  @ApiProperty({
    description: 'Push Time (ISO 8601)',
    example: '2025-01-01T19:00:02+08:00',
  })
  @IsString()
  @IsNotEmpty()
  pushTime: string;

  @ApiProperty({
    description: 'Video URL (mp4/avi/wmv/rmvb)',
    example: 'https://example.com/video.mp4',
  })
  @IsString()
  @IsNotEmpty()
  videoUrl: string;
}

