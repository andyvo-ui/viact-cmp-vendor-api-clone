import { IsDateString, IsOptional, IsString, IsIn } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * Query DTO for chart endpoints that filter by push time range (from/to)
 */
export class QueryAiMonitoringChartsFromToDto {
  @ApiProperty({
    description: 'Start of time range (ISO 8601). Filter by push time (pushAt).',
    example: '2026-01-01T00:00:00.000Z',
  })
  @IsDateString()
  from: string;

  @ApiProperty({
    description: 'End of time range (ISO 8601). Filter by push time (pushAt).',
    example: '2026-01-31T23:59:59.999Z',
  })
  @IsDateString()
  to: string;
}

const GROUP_BY_VALUES = ['day', 'week', 'month'] as const;
export type AiMonitoringChartGroupBy = (typeof GROUP_BY_VALUES)[number];

/**
 * Query DTO for overview chart: time range, groupBy, and timezone
 */
export class QueryAiMonitoringOverviewChartDto extends QueryAiMonitoringChartsFromToDto {
  @ApiPropertyOptional({
    description: 'Group results by day, week, or month',
    enum: GROUP_BY_VALUES,
    default: 'day',
  })
  @IsOptional()
  @IsIn(GROUP_BY_VALUES)
  groupBy?: AiMonitoringChartGroupBy = 'day';

  @ApiPropertyOptional({
    description: 'IANA timezone for date in response (e.g. Asia/Hong_Kong). Default UTC.',
    example: 'Asia/Hong_Kong',
  })
  @IsOptional()
  @IsString()
  timezone?: string;
}
