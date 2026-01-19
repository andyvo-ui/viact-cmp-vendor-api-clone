import { IsString, IsOptional, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * DTO for querying E-Permit alerts with filtering, search, and pagination
 */
export class QueryEPermitAlertDto {
  @ApiProperty({
    description: 'Page number for pagination',
    example: 1,
    default: 1,
    required: false,
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  page?: number = 1;

  @ApiProperty({
    description: 'Number of items per page',
    example: 20,
    default: 20,
    required: false,
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  pageSize?: number = 20;

  @ApiPropertyOptional({
    description:
      'Search keyword to filter alerts by alertId, epermitId, alertType, or alertMessage (searches across all languages in the multilingual alertMessage JSON field). Performs partial match search.',
    example: 'permit-expiring',
    required: false,
    type: String,
  })
  @IsString()
  @IsOptional()
  keyword?: string;

  @ApiPropertyOptional({
    description:
      'Filter by alert type(s). Multiple values can be provided as comma-separated string. Valid values: 1 (Permit Expired), 2 (Permit Expiring Soon), 3 (Permit Not Approved), 4 (Permit Cancelled), 5 (Safety Violation), 6 (Invalid Permit Access), 7 (Others). Example: "1,2,3"',
    example: '1,2',
    required: false,
    type: String,
  })
  @IsString()
  @IsOptional()
  alertType?: string;
}
