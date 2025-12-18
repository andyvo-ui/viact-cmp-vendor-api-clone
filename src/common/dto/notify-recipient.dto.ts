import { IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * Common DTO for notify recipient information
 * Used across all monitoring modules for alert notifications
 */
export class NotifyRecipientDto {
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
    description: "Notify Recipient's Phone Number",
    example: '65460369',
    required: false,
  })
  @IsString()
  @IsOptional()
  phone?: string;
}


