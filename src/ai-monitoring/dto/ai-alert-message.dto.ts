import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * DTO for AI alert message with multilingual support
 */
export class AiAlertMessageDto {
  @ApiProperty({
    description: 'Alert Message (zh-CN)',
    example: '抽烟行为',
  })
  @IsString()
  @IsNotEmpty()
  'zh-CN': string;

  @ApiProperty({
    description: 'Alert Message (zh-HK)',
    example: '抽烟行爲',
  })
  @IsString()
  @IsNotEmpty()
  'zh-HK': string;

  @ApiProperty({
    description: 'Alert Message (en-HK)',
    example: 'smoking behaviour',
  })
  @IsString()
  @IsNotEmpty()
  'en-HK': string;
}

