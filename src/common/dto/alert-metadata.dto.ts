import { IsOptional, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { NotifyRecipientDto } from './notify-recipient.dto';

/**
 * Common DTO for alert metadata
 * Used across all monitoring modules for additional alert information
 */
export class AlertMetadataDto {
  @ApiProperty({
    description: 'Notify Recipient Information',
    type: NotifyRecipientDto,
    required: false,
    example: {
      StaffID: '5743763',
      name: 'Mike',
      phone: '65460369',
    },
  })
  @ValidateNested()
  @Type(() => NotifyRecipientDto)
  @IsOptional()
  notifyRecipient?: NotifyRecipientDto;
}


