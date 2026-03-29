import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsString,
  IsOptional,
  IsDateString,
  IsArray,
  ValidateNested,
} from 'class-validator';
import {
  IncidentLogType,
  IncidentLogSeverity,
  IncidentLogStatus,
} from 'src/database/models/incident-log.model';
import { AddIncidentLogAttachmentDto } from './add-incident-log-attachment.dto';
import { Type } from 'class-transformer';

export class CreateIncidentLogDto {
  @ApiProperty({
    enum: IncidentLogType,
    description: 'The type of incident log',
  })
  @IsEnum(IncidentLogType)
  type: IncidentLogType;

  @ApiProperty({
    enum: IncidentLogSeverity,
    description: 'The severity of incident log',
  })
  @IsEnum(IncidentLogSeverity)
  severity: IncidentLogSeverity;

  @ApiPropertyOptional({
    enum: IncidentLogStatus,
    description: 'The status of incident log',
  })
  @IsEnum(IncidentLogStatus)
  @IsOptional()
  status?: IncidentLogStatus;

  @ApiProperty({
    description: 'The name of incident log',
  })
  @IsString()
  name: string;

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

  @ApiProperty({
    description: 'The incident date of incident log',
  })
  @IsDateString()
  incident_date: Date;

  @ApiProperty({
    description: 'The users involved in the incident log',
  })
  @IsArray()
  @IsString({ each: true })
  users: string[];

  @ApiProperty({
    description: 'The attachments of the incident log',
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AddIncidentLogAttachmentDto)
  attachments: AddIncidentLogAttachmentDto[];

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
