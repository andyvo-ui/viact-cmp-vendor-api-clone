import { IsArray, ValidateNested, ArrayMinSize } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { UpsertDeviceDto } from './upsert.device.param.dto';

/**
 * DTO for batch upserting smart monitoring devices
 * CIC 14.1HW-SW-001 Push devices data (batch)
 */
export class UpsertDevicesBatchDto {
  @ApiProperty({
    description: 'Array of device data to upsert',
    type: [UpsertDeviceDto],
    example: [
      {
        siteId: 'SITE-001',
        cicSiteId: 1234567890,
        deviceSn: 'DEV-SN-12345',
        deviceName: 'Smart Monitoring Device 001',
        pushTime: '2024-12-04T10:30:00Z',
        context: {
          workerName: 'John Doe',
          phone: '+852-1234-5678',
          workTrade: 'Electrician',
          ContractorID: 'CONT-001',
          ContractorName: 'ABC Construction Ltd',
          Gender: 'Male',
          Age: '35',
        },
      },
      {
        siteId: 'SITE-001',
        cicSiteId: 1234567890,
        deviceSn: 'DEV-SN-67890',
        deviceName: 'Smart Monitoring Device 002',
        pushTime: '2024-12-04T10:35:00Z',
        context: {
          workerName: 'Jane Smith',
          phone: '+852-9876-5432',
          workTrade: 'Carpenter',
        },
      },
    ],
  })
  @IsArray()
  @ArrayMinSize(1, { message: 'At least one device must be provided' })
  @ValidateNested({ each: true })
  @Type(() => UpsertDeviceDto)
  devices: UpsertDeviceDto[];
}

