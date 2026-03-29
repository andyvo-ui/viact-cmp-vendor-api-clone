import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsString, IsOptional, IsDateString } from 'class-validator';
import {
  IncidentLogType,
  IncidentLogStatus,
  IncidentLogSeverity,
} from 'src/database/models/incident-log.model';

export class UpdateIncidentLogDto {
  @ApiPropertyOptional({
    enum: IncidentLogType,
    description: 'The type of incident log',
  })
  @IsEnum(IncidentLogType)
  @IsOptional()
  type?: IncidentLogType;

  @ApiPropertyOptional({
    enum: IncidentLogSeverity,
    description: 'The severity of incident log',
  })
  @IsEnum(IncidentLogSeverity)
  @IsOptional()
  severity?: IncidentLogSeverity;

  @ApiPropertyOptional({
    enum: IncidentLogStatus,
    description: 'The status of incident log',
  })
  @IsEnum(IncidentLogStatus)
  @IsOptional()
  status?: IncidentLogStatus;

  @ApiPropertyOptional({
    description: 'The name of incident log',
  })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({
    description: 'The description of incident log',
  })
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({
    description: 'The longitude of incident log',
  })
  @IsString()
  @IsOptional()
  longitude?: string;

  @ApiPropertyOptional({
    description: 'The latitude of incident log',
  })
  @IsString()
  @IsOptional()
  latitude?: string;

  @ApiPropertyOptional({
    description: 'The incident date of incident log',
  })
  @IsDateString()
  @IsOptional()
  incident_date?: Date;

  @ApiPropertyOptional({
    description: 'The related task id of the incident log',
  })
  @IsOptional()
  @IsString()
  related_task_id?: string;

  @ApiPropertyOptional({
    description: 'The related event id of the incident log',
  })
  @IsOptional()
  @IsString()
  related_event_id?: string;

  @ApiPropertyOptional({
    description: 'The location of the incident log',
  })
  @IsOptional()
  @IsString()
  location?: string;
}
