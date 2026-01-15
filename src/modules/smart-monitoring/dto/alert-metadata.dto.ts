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

export class TriggerPersonnelDto {
  @ApiProperty({
    description: "Trigger Personnel's ID",
    example: 'W1001',
  })
  @IsString()
  @IsOptional()
  id?: string;

  @ApiProperty({
    description: "Trigger Personnel's Name",
    example: 'Iris',
  })
  @IsString()
  @IsOptional()
  name?: string;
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

  @ApiProperty({
    description: 'Trigger Personnel (id, name)',
    type: TriggerPersonnelDto,
    required: false,
    example: {
      id: 'W1001',
      name: 'Iris',
    },
  })
  @ValidateNested()
  @Type(() => TriggerPersonnelDto)
  @IsOptional()
  triggerPersonnel?: TriggerPersonnelDto;

  @ApiProperty({
    description: 'Image URL',
    example: 'https://xxxx.jpeg',
    required: false,
  })
  @IsString()
  @IsOptional()
  imageUrl?: string;
}

