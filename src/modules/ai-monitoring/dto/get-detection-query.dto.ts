import { IsString, IsOptional, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

/**
 * Query params for GET /api/detection — mirrors ECMP DetectionController.getAll exactly.
 *
 * ECMP params (source: viact-backend-nestjs/src/detection/detection.controller.ts):
 *   period_from, period_to, monitor_id, timezone, approved, status,
 *   user_feedback_status, engine, page, limit, order, order_by, q
 */
export class GetDetectionQueryDto {
  @ApiPropertyOptional({ description: 'Override site (company_code). Defaults to token company_code.' })
  @IsString()
  @IsOptional()
  company_code?: string;

  @ApiPropertyOptional({ example: '2024-01-01T00:00:00Z' })
  @IsString()
  @IsOptional()
  period_from?: string;

  @ApiPropertyOptional({ example: '2024-12-31T23:59:59Z' })
  @IsString()
  @IsOptional()
  period_to?: string;

  @ApiPropertyOptional({ description: 'Filter by monitor UUID' })
  @IsString()
  @IsOptional()
  monitor_id?: string;

  @ApiPropertyOptional({ default: 'Asia/Hong_Kong' })
  @IsString()
  @IsOptional()
  timezone?: string = 'Asia/Hong_Kong';

  @ApiPropertyOptional({ description: "'yes' | 'no' | 'rejected'" })
  @IsString()
  @IsOptional()
  approved?: string;

  @ApiPropertyOptional({ description: 'Comma-separated detection statuses' })
  @IsString()
  @IsOptional()
  status?: string;

  @ApiPropertyOptional({ description: 'Comma-separated user feedback statuses' })
  @IsString()
  @IsOptional()
  user_feedback_status?: string;

  @ApiPropertyOptional({
    description: 'Comma-separated engine IDs (e.g. smoking-behaviour,ppe-violation)',
    example: 'smoking-behaviour,ppe-violation',
  })
  @IsString()
  @IsOptional()
  engine?: string;

  @ApiPropertyOptional({ example: 1, default: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  page?: number = 1;

  @ApiPropertyOptional({ example: 20, default: 20 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  limit?: number = 20;

  @ApiPropertyOptional({ enum: ['ASC', 'DESC'], default: 'DESC' })
  @IsString()
  @IsOptional()
  order?: string = 'DESC';

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  order_by?: string;

  @ApiPropertyOptional({ description: 'Keyword search' })
  @IsString()
  @IsOptional()
  q?: string;
}
