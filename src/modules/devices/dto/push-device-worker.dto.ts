import { IsString, IsOptional } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

/**
 * Worker properties for smart-monitoring-device category
 * Used in PushDeviceDto when category4S is smart-monitoring-device
 */
export class PushDeviceWorkerDto {
  @ApiPropertyOptional({
    description: 'Worker ID',
    example: 'WORKER-001',
  })
  @IsString()
  @IsOptional()
  workerId?: string;

  @ApiPropertyOptional({
    description: 'Worker Name',
    example: 'John Doe',
  })
  @IsString()
  @IsOptional()
  workerName?: string;

  @ApiPropertyOptional({
    description: 'Phone number',
    example: '+852-1234-5678',
  })
  @IsString()
  @IsOptional()
  phone?: string;
}
