import {
  IsString,
  IsOptional,
  IsNumber,
  IsNotEmpty,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { WorkerContextDto } from './worker-context.dto';

/**
 * DTO for upserting (insert or update) a smart monitoring device
 * CIC 14.1HW-SW-001 Push devices data
 */
export class UpsertDeviceDto {
  @ApiProperty({
    description: 'Site ID',
    example: 'SITE-001',
  })
  @IsString()
  @IsNotEmpty()
  siteId: string;

  @ApiProperty({
    description: 'CIC Site ID',
    example: 1234567890,
    required: false,
  })
  @IsNumber()
  @IsOptional()
  cicSiteId?: number;

  @ApiProperty({
    description: 'Device Serial Number',
    example: 'DEV-SN-12345',
  })
  @IsString()
  @IsNotEmpty()
  deviceSn: string;

  @ApiProperty({
    description: 'Device Name',
    example: 'Smart Monitoring Device 001',
  })
  @IsString()
  @IsNotEmpty()
  deviceName: string;

  @ApiProperty({
    description: 'Push Time (ISO 8601)',
    example: '2024-12-04T10:30:00Z',
  })
  @IsString()
  @IsNotEmpty()
  pushTime: string;

  @ApiProperty({
    description: 'Worker context information',
    type: WorkerContextDto,
  })
  @ValidateNested()
  @Type(() => WorkerContextDto)
  @IsNotEmpty()
  context: WorkerContextDto;

  @ApiPropertyOptional({
    description: 'Optional metadata (imageUrl, zoneId, coordinateSystem, remark)',
    example: {
      imageUrl: 'https://xxxx.jpeg',
      zoneId: '4390490324',
      coordinateSystem: 'WGS-84',
      remark: 'Device remark message',
    },
  })
  @IsOptional()
  metadata?: {
    imageUrl?: string;
    zoneId?: string;
    coordinateSystem?: string;
    remark?: string;
  };
}

