import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsEnum, IsOptional, IsString } from 'class-validator';
import { PaginationDto } from 'src/common/dto/pagination.dto';

export enum SortOrder {
  ASC = 'ASC',
  DESC = 'DESC',
}

export class GetMewpAlertsDto extends PaginationDto {
  @ApiPropertyOptional({
    description: 'Keyword to search alerts (matches alertType or alertMessage)',
    example: 'battery',
  })
  @IsOptional()
  @IsString()
  keyword?: string;

  @ApiPropertyOptional({
    description: 'Filter alerts from this date (ISO string)',
    example: '2025-01-01T00:00:00Z',
  })
  @IsOptional()
  @IsDateString()
  from?: string;

  @ApiPropertyOptional({
    description: 'Filter alerts to this date (ISO string)',
    example: '2025-01-31T23:59:59Z',
  })
  @IsOptional()
  @IsDateString()
  to?: string;

  @ApiPropertyOptional({
    description: 'Field to sort by',
    example: 'alertTime',
  })
  @IsOptional()
  @IsString()
  sortBy?: string;

  @ApiPropertyOptional({
    description: 'Sort order (ASC or DESC)',
    enum: SortOrder,
    example: SortOrder.DESC,
  })
  @IsOptional()
  @IsEnum(SortOrder)
  sortOrder?: SortOrder;

  @ApiPropertyOptional({
    description: 'Filter alerts by alert type',
    example: 'battery',
  })
  @IsOptional()
  @IsString()
  alertType?: string;

  @ApiPropertyOptional({
    description: 'Filter alerts by alert level',
    example: 'warning',
  })
  @IsOptional()
  @IsString()
  alertLevel?: string;

  @ApiPropertyOptional({
    description: 'Filter alerts by alert status',
    example: 'warning',
  })
  @IsOptional()
  @IsString()
  alertStatus?: string;
}
