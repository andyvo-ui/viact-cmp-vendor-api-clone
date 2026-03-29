import {
  IsString,
  IsNotEmpty,
  IsArray,
  IsEnum,
  IsOptional,
  IsObject,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { DomainType } from 'src/database/models/report.model';

export class CreateReportDto {
  @ApiProperty({ description: 'Report name' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ enum: DomainType, description: 'Report domain' })
  @IsEnum(DomainType)
  @IsNotEmpty()
  domain: DomainType;

  @ApiProperty({ description: 'Template ID reference' })
  @IsString()
  @IsNotEmpty()
  template_id: string;

  @ApiProperty({ type: 'array', description: 'Card configurations' })
  @IsArray()
  @IsNotEmpty()
  @IsObject({ each: true })
  @Type(() => Object)
  cards: Record<string, any>[];

  @ApiPropertyOptional({
    type: Object,
    description: 'Global report state (JSON)',
  })
  @IsObject()
  @IsOptional()
  global_state?: Record<string, any>;
}
