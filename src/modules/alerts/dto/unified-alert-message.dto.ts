import { ApiProperty } from '@nestjs/swagger';

/**
 * Alert message structure with multilingual support for Unified alerts
 */
export class UnifiedAlertMessageDto {
  @ApiProperty({
    description: 'Alert Message (English - Hong Kong)',
    example: 'Alert detected',
  })
  'en-HK': string;

  @ApiProperty({
    description: 'Alert Message (Traditional Chinese - Hong Kong)',
    example: '偵測到警報',
  })
  'zh-HK': string;

  @ApiProperty({
    description: 'Alert Message (Simplified Chinese)',
    example: '检测到警报',
  })
  'zh-CN': string;
}
