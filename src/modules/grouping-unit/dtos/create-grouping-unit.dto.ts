import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsUUID,
  IsOptional,
  IsObject,
  IsArray,
} from 'class-validator';

export class CreateGroupingUnitDto {
  @ApiProperty({
    description: 'Name of the grouping unit',
    example: 'Contract A',
  })
  @IsString()
  name: string;

  @ApiProperty({
    description: 'Level ID for the grouping unit',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsUUID()
  level_id: string;

  @ApiPropertyOptional({
    description: 'Parent unit ID',
    example: '123e4567-e89b-12d3-a456-426614174001',
  })
  @IsOptional()
  @IsUUID()
  parent_id?: string;

  @ApiProperty({
    description: 'Code of the grouping unit',
    example: 'CNT-001',
  })
  @IsString()
  code: string;

  @ApiPropertyOptional({
    description: 'Array of company codes (required for PROJECT type)',
    example: ['company-123'],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  company_codes?: string[];

  @ApiPropertyOptional({
    description: 'Dynamic metadata for the grouping unit',
    example: {
      contract_number: 'CNT-2024-001',
      region: 'North',
      manager: 'John Doe',
    },
  })
  @IsOptional()
  @IsObject()
  metadata?: any;
}
