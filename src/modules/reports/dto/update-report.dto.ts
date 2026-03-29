import { IsString, IsOptional, IsArray, IsObject } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class UpdateReportDto {
  @ApiPropertyOptional({ description: 'Report name' })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({ type: 'array', description: 'Card configurations' })
  @IsArray()
  @IsOptional()
  @IsObject({ each: true })
  @Type(() => Object)
  cards?: Record<string, any>[];

  @ApiPropertyOptional({
    type: Object,
    description: 'Global report state (JSON)',
  })
  @IsObject()
  @IsOptional()
  global_state?: Record<string, any>;
}
