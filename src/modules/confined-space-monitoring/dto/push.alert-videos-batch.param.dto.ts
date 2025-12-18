import { IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { PushAlertVideoDto } from './push.alert-video.param.dto';

/**
 * DTO for batch pushing alert video URLs
 * CIC 18.4HW-GD-004 Push alert video info
 * The request body is an array of alert video objects
 */
export class PushAlertVideosBatchDto extends Array<PushAlertVideoDto> {
  @ApiProperty({
    description: 'Array of alert video data',
    type: [PushAlertVideoDto],
    isArray: true,
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PushAlertVideoDto)
  alertVideos?: PushAlertVideoDto[];
}

