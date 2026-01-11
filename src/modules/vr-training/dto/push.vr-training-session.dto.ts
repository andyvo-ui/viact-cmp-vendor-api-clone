import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional, IsNotEmpty, ValidateIf } from 'class-validator';

/**
 * DTO for pushing VR safety training session data
 * 22.1SW-VR-001 Push training data
 */
export class PushVrTrainingSessionDto {
  @ApiProperty({
    description: 'Site ID, either cicSiteId or siteId is required',
    example: '203293023323',
    required: false,
  })
  @IsString()
  @ValidateIf((o) => o.siteId !== undefined || !o.cicSiteId)
  @IsNotEmpty({ message: 'siteId must not be empty if provided' })
  siteId?: string;

  @ApiProperty({
    description: 'cicSiteId, either cicSiteId or siteId is required',
    example: 4348493849,
    required: false,
  })
  @IsNumber()
  @ValidateIf((o) => o.cicSiteId !== undefined || !o.siteId)
  @IsNotEmpty({ message: 'cicSiteId must not be empty if provided' })
  cicSiteId?: number;

  @ApiProperty({
    description: 'Training ID (process ID)',
    example: 'P49348934',
  })
  @IsString()
  @IsNotEmpty()
  trainingId: string;

  @ApiProperty({
    description: 'Training type (1- Quality and Technical Briefing, 2- Safety Training Briefing)',
    example: 2,
  })
  @IsNumber()
  trainingType: number;

  @ApiProperty({
    description: 'Training name (process name)',
    example: 'process 1',
  })
  @IsString()
  @IsNotEmpty()
  trainingName: string;

  @ApiProperty({
    description: 'Processor name (trainer name)',
    example: 'roman',
  })
  @IsString()
  @IsNotEmpty()
  processorName: string;

  @ApiProperty({
    description: 'Disclose the names of the objects (with multiple ones separated by commas)',
    example: 'training 1',
  })
  @IsString()
  @IsNotEmpty()
  processObjs: string;

  @ApiPropertyOptional({
    description: 'Optional metadata for vr-training session',
    example: {},
  })
  @IsOptional()
  metadata?: Record<string, any>;
}


