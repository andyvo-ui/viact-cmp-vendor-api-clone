import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * DTO for alert message in multiple languages
 */
export class AlertMessageDto {
  @ApiProperty({
    description: 'Alert message in English (Hong Kong)',
    example: 'Humidity Alert',
  })
  @IsString()
  @IsNotEmpty()
  'en-HK': string;

  @ApiProperty({
    description: 'Alert message in Traditional Chinese (Hong Kong)',
    example: '濕度警報',
  })
  @IsString()
  @IsNotEmpty()
  'zh-HK': string;

  @ApiProperty({
    description: 'Alert message in Simplified Chinese',
    example: '湿度警报',
  })
  @IsString()
  @IsNotEmpty()
  'zh-CN': string;
}

