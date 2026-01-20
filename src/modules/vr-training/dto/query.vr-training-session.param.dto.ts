import { IsString, IsOptional, IsInt } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

/**
 * DTO for querying VR safety training sessions with optional keyword search and training type filter
 * All query parameters are optional. If no parameters are provided, all sessions for the user's site will be returned.
 */
export class QueryVrTrainingSessionDto {
  @ApiPropertyOptional({
    description:
      'Search keyword to filter VR safety training sessions. Performs case-insensitive partial match (LIKE) search across multiple fields: ' +
      'trainingId (Training ID/Process ID), trainingName (Training name/Process name), and processorName (Processor name/Trainer name). ' +
      'The search uses wildcard matching, so partial matches are supported. For example, searching for "process" will match "process 1", "process 2", etc. ' +
      'Special characters (% and _) are automatically escaped to prevent SQL injection.',
    example: 'process 1',
    required: false,
    type: String,
  })
  @IsString()
  @IsOptional()
  keyword?: string;

  @ApiPropertyOptional({
    description:
      'Filter by training type. Only sessions matching the specified training type will be returned. ' +
      'Common training type values: 1 (Quality and Technical Briefing), 2 (Safety Training Briefing). ' +
      'The exact values depend on the upstream system configuration. ' +
      'Use the GET /cmp/vr-training/sessions/training-types endpoint to retrieve all available training types for your site.',
    example: 2,
    required: false,
    type: Number,
    enum: [1, 2],
  })
  @Type(() => Number)
  @IsInt()
  @IsOptional()
  trainingType?: number;
}

