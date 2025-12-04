import { IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class NotifyRecipientDto {
  @ApiProperty({
    description: "Notify Recipient's Name",
    example: 'John Doe',
  })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({
    description: "Notify Recipient's Phone",
    example: '+85212345678',
  })
  @IsString()
  @IsOptional()
  phone?: string;
}

/**
 * DTO for alert metadata
 */
export class AlertMetadataDto {
  @ApiProperty({
    description: 'Notify Recipient (name, phone)',
    type: NotifyRecipientDto,
    required: false,
    example: {
      name: 'John Doe',
      phone: '+85212345678',
    },
  })
  @ValidateNested()
  @Type(() => NotifyRecipientDto)
  @IsOptional()
  notifyRecipient?: NotifyRecipientDto;
}

