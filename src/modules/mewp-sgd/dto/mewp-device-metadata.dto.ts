import { IsString, IsOptional } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class MewpDeviceMetadataDto {
  @ApiPropertyOptional({
    description: 'Remark',
    example: 'this is a smart watch',
  })
  @IsString()
  @IsOptional()
  remark?: string;
}
