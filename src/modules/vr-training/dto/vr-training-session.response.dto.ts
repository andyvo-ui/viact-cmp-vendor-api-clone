import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * Response DTO for a single VR safety training session
 */
export class VrTrainingSessionResponseDto {
  @ApiProperty({
    description: 'Auto-incrementing ID',
    example: 1,
  })
  id: number;

  @ApiPropertyOptional({
    description: 'Site ID',
    example: 'XPC-CMP',
  })
  siteId?: string;

  @ApiProperty({
    description: 'CIC Site ID',
    example: 1000000001,
  })
  cicSiteId: number;

  @ApiProperty({
    description: 'Training ID (process ID)',
    example: 'P49348934',
  })
  trainingId: string;

  @ApiProperty({
    description:
      'Training type: 1 (Quality and Technical Briefing), 2 (Safety Training Briefing)',
    example: 2,
    enum: [1, 2],
  })
  trainingType: number;

  @ApiProperty({
    description: 'Training name (process name)',
    example: 'process 1',
  })
  trainingName: string;

  @ApiProperty({
    description: 'Processor name (trainer name)',
    example: 'roman',
  })
  processorName: string;

  @ApiProperty({
    description:
      'Process objects (names of the objects, multiple separated by commas)',
    example: 'training 1, training 2',
  })
  processObjs: string;

  @ApiPropertyOptional({
    description: 'Optional metadata for vr-training session',
    example: {},
  })
  metadata?: Record<string, any> | null;

  @ApiProperty({
    description: 'Created timestamp (ISO 8601)',
    example: '2025-01-15T10:30:00Z',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Updated timestamp (ISO 8601)',
    example: '2025-01-15T10:30:00Z',
  })
  updatedAt: Date;
}

/**
 * Response DTO for VR safety training sessions list
 */
export class VrTrainingSessionsListResponseDto {
  @ApiProperty({
    description: 'Response code',
    example: 10000,
  })
  code: number;

  @ApiProperty({
    description: 'Response message',
    example: 'success',
  })
  msg: string;

  @ApiProperty({
    description: 'Array of VR safety training sessions',
    type: [VrTrainingSessionResponseDto],
  })
  data: VrTrainingSessionResponseDto[];
}

/**
 * Response DTO for VR training types list
 */
export class VrTrainingTypesResponseDto {
  @ApiProperty({
    description: 'Response code',
    example: 10000,
  })
  code: number;

  @ApiProperty({
    description: 'Response message',
    example: 'success',
  })
  msg: string;

  @ApiProperty({
    description:
      'Array of distinct training types available for the user site. Training type values: 1 (Quality and Technical Briefing), 2 (Safety Training Briefing)',
    type: [Number],
    example: [1, 2],
  })
  data: number[];
}
