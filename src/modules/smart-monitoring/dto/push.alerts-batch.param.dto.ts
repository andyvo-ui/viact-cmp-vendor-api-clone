import { IsArray, ArrayMinSize, ValidateNested, IsNotEmpty } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { PushAlertDto } from './push.alert.param.dto';

/**
 * DTO for pushing alert data in batch
 */
export class PushAlertsBatchDto {
  @ApiProperty({
    description: 'Array of alert objects',
    type: [PushAlertDto],
    example: [
      {
        siteId: '1693279120646',
        deviceSn: 'SN-8655078237',
        pushTime: '2025-01-06T14:40:16+08:00',
        alertId: 'ALERT-20250106-001',
        alertType: 'abnormal-blood-pressure',
        alertLevel: 0,
        alertMessage: {
          'zh-CN': '血压异常',
          'zh-HK': '血壓異常',
          'en-HK': 'Abnormal blood pressure',
        },
        alertTime: '2025-01-06T14:40:16+08:00',
        alertNum: 150.5,
      },
    ],
  })
  @IsArray()
  @ArrayMinSize(1, { message: 'At least one alert is required' })
  @ValidateNested({ each: true })
  @Type(() => PushAlertDto)
  @IsNotEmpty()
  alerts: PushAlertDto[];
}

