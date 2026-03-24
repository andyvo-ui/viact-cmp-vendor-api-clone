import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString, IsUUID } from 'class-validator';

export class UpdateGroupingLevelDto {
  @ApiPropertyOptional({
    description: 'Updated name for the level',
    example: 'Zone',
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({
    description: 'Updated code for the level',
    example: 'ZONE',
  })
  @IsOptional()
  @IsString()
  code?: string;

  @ApiPropertyOptional({
    description:
      'Target level ID used to reposition this level. Must be combined with position.',
  })
  @IsOptional()
  @IsUUID()
  target_level_id?: string;

  @ApiPropertyOptional({
    description: "Relative position to the target level. Either 'before' or 'after'.",
    example: 'after',
  })
  @IsOptional()
  @IsIn(['before', 'after'])
  position?: 'before' | 'after';
}
