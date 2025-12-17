import { IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * DTO for notify recipient
 */
export class NotifyRecipientDto {
  @ApiProperty({
    description: "Notify Recipient's name",
    example: 'John Doe',
    required: false,
  })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({
    description: "Notify Recipient's phone number",
    example: '+85212345678',
    required: false,
  })
  @IsString()
  @IsOptional()
  phone?: string;
}

