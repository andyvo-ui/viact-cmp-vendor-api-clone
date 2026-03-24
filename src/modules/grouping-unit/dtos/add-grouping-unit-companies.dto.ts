import { ApiProperty } from '@nestjs/swagger';
import { ArrayNotEmpty, IsArray, IsString } from 'class-validator';

export class AddGroupingUnitCompaniesDto {
  @ApiProperty({
    description: 'List of company codes to attach to the unit',
    example: ['COMP-001', 'COMP-002'],
  })
  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  company_codes: string[];
}
