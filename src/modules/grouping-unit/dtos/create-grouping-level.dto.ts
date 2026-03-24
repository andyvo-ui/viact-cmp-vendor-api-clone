import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateGroupingLevelDto {
  @ApiProperty({
    description: 'Unique code for the grouping level',
    example: 'ZONE',
  })
  @IsString()
  code: string;

  @ApiProperty({
    description: 'Display name for the grouping level',
    example: 'Zone',
  })
  @IsString()
  name: string;

  @ApiPropertyOptional({
    description:
      'Insert the new level before the referenced level. Cannot be used together with insert_after_level_id.',
  })
  @IsOptional()
  @IsUUID()
  insert_before_level_id?: string;

  @ApiPropertyOptional({
    description:
      'Insert the new level after the referenced level. Cannot be used together with insert_before_level_id.',
  })
  @IsOptional()
  @IsUUID()
  insert_after_level_id?: string;
}
