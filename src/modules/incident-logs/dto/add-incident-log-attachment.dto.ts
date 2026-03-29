import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumber, IsString, IsOptional } from 'class-validator';

export class AddIncidentLogAttachmentDto {
  @ApiPropertyOptional({
    description: 'The extension of the attachment',
  })
  @IsString()
  @IsOptional()
  ext?: string;

  @ApiProperty({
    description: 'The size of the attachment',
  })
  @IsNumber()
  size: number;

  @ApiProperty({
    description: 'The timestamp of the attachment',
  })
  @IsNumber()
  timestamps: number;

  @ApiProperty({
    description: 'The URL of the attachment',
  })
  @IsString()
  file_url: string;

  @ApiProperty({
    description: 'The name of the attachment',
  })
  @IsString()
  file_name: string;
}
