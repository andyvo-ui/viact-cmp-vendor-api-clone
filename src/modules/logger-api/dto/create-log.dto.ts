import { IsString, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateLogDto {
  @ApiProperty({
    description: 'Log category, e.g. "comment_editing", "status_editing", "zone_editing"',
    example: 'comment_editing',
  })
  @IsString()
  type: string;

  @ApiPropertyOptional({
    description: 'Action performed, e.g. "create", "update", "delete"',
    example: 'create',
  })
  @IsOptional()
  @IsString()
  action?: string;

  @ApiPropertyOptional({ description: 'Detection / alert UUID', example: 'abc-123' })
  @IsOptional()
  @IsString()
  detectionId?: string;

  @ApiPropertyOptional({ description: 'Human-readable alert sequence number', example: 'A-001' })
  @IsOptional()
  @IsString()
  alertId?: string;

  @ApiPropertyOptional({ description: 'Previous status/value (for status_editing)', example: 'Open' })
  @IsOptional()
  @IsString()
  from?: string;

  @ApiPropertyOptional({ description: 'New status/value (for status_editing)', example: 'Closed' })
  @IsOptional()
  @IsString()
  to?: string;

  @ApiPropertyOptional({ description: 'Comment text (for comment_editing)', example: 'Updated the zone' })
  @IsOptional()
  @IsString()
  comment?: string;

  @ApiPropertyOptional({ description: 'AI engine name (for zone_editing)', example: 'PPE' })
  @IsOptional()
  @IsString()
  engine?: string;

  @ApiPropertyOptional({ description: 'Camera / monitor ID (for zone_editing)', example: 'cam-001' })
  @IsOptional()
  @IsString()
  cameraId?: string;
}
