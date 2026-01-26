import { ApiProperty } from '@nestjs/swagger';

/**
 * DTO for AI alert message with multilingual support
 * Supports any number of languages using language codes as keys
 */
export class AiAlertMessageDto {
  [key: string]: string;
}

