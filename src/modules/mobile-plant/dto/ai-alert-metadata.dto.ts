import { IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { AiAlertMetadataDto } from '../../ai-monitoring/dto/ai-alert-metadata.dto';

export class MobilePlantAlertMetadataDto extends AiAlertMetadataDto {
  @ApiProperty({
    description: 'Alert distance (meters)',
    example: '10m',
    required: false,
  })
  @IsString()
  @IsOptional()
  alertDistance?: string;
}
  