import { IsBoolean, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { NotifyRecipientDto } from './notify-recipient.dto';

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

  @ApiProperty({
    description: 'Trigger Personnel Information',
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

  @ApiProperty({
    description: 'Worker ID',
    example: 'W1001',
    required: false,
  })
  @IsString()
  @IsOptional()
  workerId?: string;

  @ApiProperty({
    description: 'Bio Status',
    example: true,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  bioStatus?: boolean;

  @ApiProperty({
    description: 'SOS Flag',
    example: true,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  sosFlag?: boolean;
}
