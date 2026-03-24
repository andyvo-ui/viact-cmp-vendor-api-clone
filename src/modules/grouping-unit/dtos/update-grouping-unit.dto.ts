import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { CreateGroupingUnitDto } from './create-grouping-unit.dto';
import { IsArray, IsString, IsOptional } from 'class-validator';

export class UpdateGroupingUnitDto extends PartialType(CreateGroupingUnitDto) {
  @ApiPropertyOptional({
    description: 'Name of the grouping unit',
    example: 'Updated Contract A',
  })
  name?: string;

  @ApiPropertyOptional({
    description: 'Dynamic metadata for the grouping unit',
    example: {
      contract_number: 'CNT-2024-001',
      region: 'South',
      manager: 'Jane Doe',
      updated_by: 'admin',
    },
  })
  metadata?: any;

  @ApiPropertyOptional({
    description: 'Array of company codes',
    example: ['company-123', 'company-456'],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  company_codes?: string[];
}
