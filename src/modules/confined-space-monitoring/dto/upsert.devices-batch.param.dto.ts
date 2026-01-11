import { IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { UpsertConfinedSpaceDeviceDto } from './upsert.device.param.dto';

/**
 * DTO for batch upserting (insert or update) confined space devices
 * CIC 18.1HW-GD-001 Push devices data
 */
export class UpsertDevicesBatchDto {
  @ApiProperty({
    description: 'Array of device data to upsert',
    type: [UpsertConfinedSpaceDeviceDto],
    isArray: true,
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpsertConfinedSpaceDeviceDto)
  devices: UpsertConfinedSpaceDeviceDto[];
}

