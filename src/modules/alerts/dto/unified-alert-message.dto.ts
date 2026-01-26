import { ApiProperty } from '@nestjs/swagger';

/**
 * Alert message structure with multilingual support for Unified alerts
 * Supports any number of languages using language codes as keys
 */
export class UnifiedAlertMessageDto {
  [key: string]: string;
}
