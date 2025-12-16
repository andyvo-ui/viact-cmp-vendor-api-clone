import { IsString, IsNotEmpty, IsUrl, Matches, IsDateString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';

/**
 * DTO for pushing AI monitoring alert video data
 * API 17.4HW-AC-004 Push alert video data
 */
export class PushAlertVideoDto {
  @ApiProperty({
    description: 'The unique number of the alert',
    example: '40384093843',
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

