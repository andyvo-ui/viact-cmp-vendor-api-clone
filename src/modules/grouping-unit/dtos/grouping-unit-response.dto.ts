import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class GroupingUnitResponseDto {
  @ApiProperty({
    description: 'Unique identifier',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'Name of the grouping unit',
    example: 'Contract A',
  })
  name: string;

  @ApiProperty({
    description: 'Root unit ID for the hierarchy this unit belongs to',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  root_id: string;

  @ApiPropertyOptional({
    description: 'Parent unit ID',
    example: '123e4567-e89b-12d3-a456-426614174001',
  })
  parent_id?: string;

  @ApiPropertyOptional({
    description: 'Dynamic metadata',
    example: {
      contract_number: 'CNT-2024-001',
      region: 'North',
      manager: 'John Doe',
    },
  })
  metadata?: any;

  @ApiPropertyOptional({
    description: 'Sort order within the parent',
    example: 1,
  })
  sort_order?: number;

  @ApiProperty({
    description: 'Creation timestamp',
    example: '2024-01-01T00:00:00.000Z',
  })
  created_at?: Date;

  @ApiProperty({
    description: 'Last update timestamp',
    example: '2024-01-01T00:00:00.000Z',
  })
  updated_at?: Date;

  @ApiPropertyOptional({
    description: 'Child units',
    type: [GroupingUnitResponseDto],
  })
  children?: GroupingUnitResponseDto[];

  @ApiPropertyOptional({
    description: 'Companies associated with this unit',
    type: Array,
  })
  companies?: {
    id: string;
    name: string;
    company_code: string;
    status?: string;
  }[];
}

export class GroupingUnitTreeResponseDto {
  @ApiProperty({
    description: 'Root unit details',
  })
  root: {
    id: string;
    name: string;
    description?: string;
  };

  @ApiProperty({
    description: 'Root level units',
    type: [GroupingUnitResponseDto],
  })
  hierarchy: GroupingUnitResponseDto[];

  @ApiProperty({
    description: 'Companies belonging to the root unit',
    type: Array,
  })
  companies: Array<{
    id: string;
    name: string;
    company_code: string;
    status?: string;
  }>;

  @ApiProperty({
    description: 'Total count of items',
    example: 15,
  })
  total_count: number;

  @ApiProperty({
    description: 'Count by type',
    example: {
      folder: 10,
    },
  })
  count_by_type: {
    unit: number;
  };
}
