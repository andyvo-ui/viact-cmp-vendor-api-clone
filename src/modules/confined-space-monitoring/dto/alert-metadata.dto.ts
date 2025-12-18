import { IsOptional, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { NotifyRecipientDto } from './notify-recipient.dto';

/**
 * DTO for alert metadata
 */
export class AlertMetadataDto {
  @ApiProperty({
    description: 'Notify Recipient Information',
    type: NotifyRecipientDto,
    required: false,
  })
  @ValidateNested()
  @Type(() => NotifyRecipientDto)
  @IsOptional()
  notifyRecipient?: NotifyRecipientDto;
}

