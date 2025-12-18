import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * Common DTO for alert message with multilingual support
 * Used across all monitoring modules (Smart Monitoring, AI Monitoring, Confined Space, etc.)
 */
export class AlertMessageDto {
  @ApiProperty({
    description: 'Alert Message (English - Hong Kong)',
    example: 'Temperature Alert',
  })
  @IsString()
  @IsNotEmpty()
  'en-HK': string;

  @ApiProperty({
    description: 'Alert Message (Traditional Chinese - Hong Kong)',
    example: '溫度警報',
  })
  @IsString()
  @IsNotEmpty()
  'zh-HK': string;

  @ApiProperty({
    description: 'Alert Message (Simplified Chinese)',
    example: '温度警报',
  })
  @IsString()
  @IsNotEmpty()
  'zh-CN': string;
}


