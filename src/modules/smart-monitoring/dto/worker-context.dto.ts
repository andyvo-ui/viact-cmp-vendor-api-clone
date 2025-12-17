import {
  IsString,
  IsOptional,
  IsNotEmpty,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * DTO for worker context information
 */
export class WorkerContextDto {
  @ApiProperty({
    description: 'Worker Name',
    example: 'John Doe',
  })
  @IsString()
  @IsNotEmpty()
  workerName: string;

  @ApiProperty({
    description: 'Phone number',
    example: '+852-1234-5678',
  })
  @IsString()
  @IsNotEmpty()
  phone: string;

  @ApiProperty({
    description: 'Work Trade',
    example: 'Electrician',
    required: false,
  })
  @IsString()
  @IsOptional()
  workTrade?: string;

  @ApiProperty({
    description: "Worker's Contractor ID",
    example: 'CONT-001',
    required: false,
  })
  @IsString()
  @IsOptional()
  ContractorID?: string;

  @ApiProperty({
    description: "Worker's Contractor Name",
    example: 'ABC Construction Ltd',
    required: false,
  })
  @IsString()
  @IsOptional()
  ContractorName?: string;

  @ApiProperty({
    description: "Worker's gender",
    example: 'Male',
    required: false,
  })
  @IsString()
  @IsOptional()
  Gender?: string;

  @ApiProperty({
    description: "Worker's Age",
    example: '35',
    required: false,
  })
  @IsString()
  @IsOptional()
  Age?: string;
}

