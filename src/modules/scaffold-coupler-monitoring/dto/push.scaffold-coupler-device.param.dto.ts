import { IsString, IsNotEmpty, IsNumber, IsInt, IsIn } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * DTO for pushing a single Scaffold Coupler device data
 * 23.1HW-SCF-001 Push devices data
 */
export class PushScaffoldCouplerDeviceDto {
  @ApiProperty({
    description: 'Site ID',
    example: '1693279120646',
    required: false,
  })
  @IsString()
  @IsNotEmpty()
  siteId: string;

  @ApiProperty({
    description: 'CIC Site ID (must not be null)',
    example: 3438493849,
  })
  @IsNumber()
  cicSiteId: number;

  @ApiProperty({
    description: 'Device SN',
    example: 'C-N-5-02',
  })
  @IsString()
  @IsNotEmpty()
  deviceSn: string;

  @ApiProperty({
    description: 'Device Name',
    example: 'ADT44',
  })
  @IsString()
  @IsNotEmpty()
  deviceName: string;

  @ApiProperty({
    description: 'Expiration Time (ISO 8601)',
    example: '2025-01-06T14:40:16+08:00',
  })
  @IsString()
  @IsNotEmpty()
  expirationTime: string;

  @ApiProperty({
    description: 'Device Type: 1-binary, 2-qizai, 3-drawcord',
    example: 1,
  })
  @IsInt()
  @IsIn([0, 1, 2, 3])
  deviceType: number;

  @ApiProperty({
    description: 'Device orientation (east, south, west, north)',
    example: 'east',
  })
  @IsString()
  @IsNotEmpty()
  direction: string;

  @ApiProperty({
    description: 'Location description',
    example: 'building A floor 2',
  })
  @IsString()
  @IsNotEmpty()
  locationDesc: string;
}


