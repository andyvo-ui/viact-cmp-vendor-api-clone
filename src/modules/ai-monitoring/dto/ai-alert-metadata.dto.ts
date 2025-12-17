import { IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class AiNotifyRecipientDto {
  @ApiProperty({
    description: 'Staff ID',
    example: '5743763',
    required: false,
  })
  @IsString()
  @IsOptional()
  StaffID?: string;

  @ApiProperty({
    description: "Notify Recipient's Name",
    example: 'Mike',
    required: false,
  })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({
    description: "Notify Recipient's Phone",
    example: '65460369',
    required: false,
  })
  @IsString()
  @IsOptional()
  phone?: string;
}

/**
 * DTO for AI alert metadata
 */
export class AiAlertMetadataDto {
  @ApiProperty({
    description: 'Notify Recipient (StaffID, name, phone)',
    type: AiNotifyRecipientDto,
    required: false,
    example: {
      StaffID: '5743763',
      name: 'Mike',
      phone: '65460369',
    },
  })
  @ValidateNested()
  @Type(() => AiNotifyRecipientDto)
  @IsOptional()
  notifyRecipient?: AiNotifyRecipientDto;

  @ApiProperty({
    description: 'The person who triggered the alert',
    example: 'Jack',
    required: false,
  })
  @IsString()
  @IsOptional()
  triggerPersonnel?: string;

  @ApiProperty({
    description: 'Picture URL of alert (jpeg/jpg/png)',
    example: 'https://xxxx.jpeg',
    required: false,
  })
  @IsString()
  @IsOptional()
  imageUrl?: string;
}

