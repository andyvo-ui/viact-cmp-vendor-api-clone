import { ApiProperty } from '@nestjs/swagger';
import { NotifyRecipientDto } from 'src/common/dto/notify-recipient.dto';

export class MewpAlertMetadataDto {
  @ApiProperty({ description: 'Notify Recipient', type: NotifyRecipientDto, required: false })
  notifyRecipient?: NotifyRecipientDto;

  @ApiProperty({ description: 'Trigger Personnel', required: false })
  triggerPersonnel?: string;

  @ApiProperty({ description: 'Image URL', required: false })
  imageUrl?: string;
}
