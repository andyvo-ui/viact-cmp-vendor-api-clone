import { ApiProperty } from '@nestjs/swagger';

/**
 * Device information DTO for Unified alerts
 */
export class UnifiedAlertDeviceDto {
  @ApiProperty({
    description: 'Unified device ID',
    example: 1,
  })
  id: number;

  @ApiProperty({
    description: 'Unified device name',
    example: 'watch 001',
  })
  deviceName: string;
}
