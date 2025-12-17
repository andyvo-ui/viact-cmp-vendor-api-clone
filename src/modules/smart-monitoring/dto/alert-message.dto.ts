import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * DTO for alert message with multilingual support
 */
export class AlertMessageDto {
  @ApiProperty({
    description: 'Alert Message (zh-CN)',
    example: '血压异常',
  })
  @IsString()
  @IsNotEmpty()
  'zh-CN': string;

  @ApiProperty({
    description: 'Alert Message (zh-HK)',
    example: '血壓異常',
  })
  @IsString()
  @IsNotEmpty()
  'zh-HK': string;

  @ApiProperty({
    description: 'Alert Message (en-HK)',
    example: 'Abnormal blood pressure',
  })
  @IsString()
  @IsNotEmpty()
  'en-HK': string;
}

