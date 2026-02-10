import { ApiProperty } from '@nestjs/swagger';

/**
 * Response for GET charts/by-alert-types
 */
export class AlertsByAlertTypesResponseDto {
  @ApiProperty({ example: 10000 })
  code: number;

  @ApiProperty({ example: 'success' })
  msg: string;

  @ApiProperty({
    description: 'Map of alert type to count',
    example: { 'danger-zone': 8, 'safety-helmet': 1 },
    additionalProperties: { type: 'number' },
  })
  data: Record<string, number>;
}

/**
 * Single bucket for overview chart: date (in user timezone) and counts per alert type as sibling keys
 * Example: { "date": "2026-01-29", "danger-zone-dl": 2, "danger-zone": 8 }
 */
export class AlertsOverviewChartBucketDto {
  @ApiProperty({
    description: 'Date string in user timezone (YYYY-MM-DD or period start)',
    example: '2026-01-29',
  })
  date: string;
}

/**
 * Response for GET charts/overview
 */
export class AlertsOverviewChartResponseDto {
  @ApiProperty({ example: 10000 })
  code: number;

  @ApiProperty({ example: 'success' })
  msg: string;

  @ApiProperty({ type: [AlertsOverviewChartBucketDto] })
  data: AlertsOverviewChartBucketDto[];
}

/**
 * Single item for alerts by device chart
 */
export class AlertsByDeviceItemDto {
  @ApiProperty({
    description: 'Device identifier (deviceSn)',
    example: '0820240112ccrraz4549060wcvu_101',
  })
  id: string;

  @ApiProperty({
    description: 'Device display name',
    example: 'MOBILE PLANT ITEM (STP1_G02_CAM00)',
  })
  name: string;

  @ApiProperty({
    description: 'Alert count in the time range',
    example: 3,
  })
  count: number;
}

/**
 * Response for GET charts/by-devices
 */
export class AlertsByDevicesResponseDto {
  @ApiProperty({ example: 10000 })
  code: number;

  @ApiProperty({ example: 'success' })
  msg: string;

  @ApiProperty({ type: [AlertsByDeviceItemDto] })
  data: AlertsByDeviceItemDto[];
}
