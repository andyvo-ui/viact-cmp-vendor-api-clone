import { ApiProperty } from '@nestjs/swagger';

/**
 * Common DTO for alert message with multilingual support
 * Used across all monitoring modules (Smart Monitoring, AI Monitoring, Confined Space, etc.)
 * Supports any number of languages using language codes as keys (e.g., 'en-HK', 'zh-HK', 'zh-CN', 'en-US', etc.)
 */
export class AlertMessageDto {
  [key: string]: string;
}


