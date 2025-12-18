import { IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * DTO for notify recipient information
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
    description: 'Recipient Name',
    example: 'Mike',
    required: false,
  })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({
    description: 'Recipient Phone Number',
    example: '65460369',
    required: false,
  })
  @IsString()
  @IsOptional()
  phone?: string;
}

