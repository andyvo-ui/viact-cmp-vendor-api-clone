import { Controller, Post, Body, HttpStatus, ParseArrayPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiBody, ApiExcludeController } from '@nestjs/swagger';
import { ConfinedSpaceAlertsService } from '../services/confined-space-alerts.service';
import { PushAlertDto } from '../dto/push.alert.param.dto';
import { PushAlertVideoDto } from '../dto/push.alert-video.param.dto';
import { UpdateAlertHandlingStatusDto } from 'src/common/dto/update.alert-handling-status.param.dto';

/**
 * Controller for managing Confined Space device alerts
 * 18.3HW-GD-003 Push alerts data
 */
@ApiExcludeController()
@ApiTags('Confined Space Monitoring')
@Controller('measurementTypes/Confined_Space')
@ApiBearerAuth()
export class ConfinedSpaceAlertsController {
  constructor(private readonly confinedSpaceAlertsService: ConfinedSpaceAlertsService) {}

  /**
   * Push Confined Space alert data (batch operation)
   * 18.3HW-GD-003 Push alerts data
   */
  @Post('alerts')
  @ApiOperation({
    summary: 'Push Confined Space alert data (18.3HW-GD-003)',
    description:
      'Insert Confined Space device alert data in batch. Receives real-time gas detection alerts including oxygen deficiencies, toxic gas exposures, and environmental threshold breaches. Each alert requires either siteId or cicSiteId. Request body is an array of alert objects.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Alert data successfully inserted',
    schema: {
      type: 'object',
      properties: {
        code: { type: 'number', example: 10000 },
        msg: { type: 'string', example: 'success' },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid request data',
  })
  @ApiBody({
    type: [PushAlertDto],
    examples: {
      Sample01: {
        value: [
          {
            siteId: 'XPC-CMP',
            cicSiteId: 1000000001,
            deviceSn: 'ac0003a0456',
            deviceName: 'ADT33',
            pushTime: '2025-01-05T05:15:37+08:00',
            alertId: '4304984343',
            alertLevel: 0,
            alertType: 'humidity',
            alertMessage: {
              'en-HK': 'Humidity Alert',
              'zh-HK': '濕度警報',
              'zh-CN': '湿度警报',
            },
            alertTime: '2025-01-05T05:15:37+08:00',
            alertNum: 296.0,
            thresholdMax: 250.0,
            thresholdMin: 50.0,
            metadata: {
              notifyRecipient: {
                StaffID: '5743763',
                name: 'Mike',
                phone: '65460369',
              },
            },
          },
        ],
      },
    },
  })
  async pushAlerts(
    @Body(new ParseArrayPipe({ items: PushAlertDto }))
    alerts: PushAlertDto[],
  ) {
    await this.confinedSpaceAlertsService.createBatch(alerts);
    return {
      code: 10000,
      msg: 'success',
    };
  }

  /**
   * Push alert video info (batch operation)
   * 18.4HW-GD-004 Push alert video info
   */
  @Post('alertsVideo')
  @ApiOperation({
    summary: 'Push alert video info (18.4HW-GD-004)',
    description:
      'Attach video evidence to existing alerts by providing accessible URLs. Supports bulk uploads for multiple alerts in a single request, linking video evidence to specific alert IDs.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Alert video info successfully updated',
    schema: {
      type: 'object',
      properties: {
        code: { type: 'number', example: 10000 },
        msg: { type: 'string', example: 'success' },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid request data',
  })
  @ApiBody({
    type: [PushAlertVideoDto],
    examples: {
      Sample01: {
        value: [
          {
            alertId: '40384093843',
            pushTime: '2025-01-01T19:00:02+08:00',
            videoUrl: 'https://xxxx.mp4',
          },
          {
            alertId: '40384093844',
            pushTime: '2025-01-01T19:00:02+08:00',
            videoUrl: 'https://xxxx.mp4',
          },
        ],
      },
    },
  })
  async pushAlertVideo(
    @Body(new ParseArrayPipe({ items: PushAlertVideoDto }))
    videos: PushAlertVideoDto[],
  ) {
    await this.confinedSpaceAlertsService.updateAlertsVideo(videos);
    return {
      code: 10000,
      msg: 'success',
    };
  }

  /**
   * Push alert handling status (batch operation)
   * 18.5HW-GD-005 Push alert handling status (optional)
   */
  @Post('alertsHandlingStatus')
  @ApiOperation({
    summary: 'Push alert handling status (18.5HW-GD-005)',
    description:
      'Update the handling status of multiple alerts in a single request. Accepts an array of alert IDs with their new status (0-Unprocessed, 1-Processing, 2-Processed) and timestamps. handleTime is required when status is 2 (Processed).',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Alert handling status successfully updated',
    schema: {
      type: 'object',
      properties: {
        code: { type: 'number', example: 10000 },
        msg: { type: 'string', example: 'success' },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid request data',
  })
  @ApiBody({
    type: [UpdateAlertHandlingStatusDto],
    examples: {
      Sample01: {
        value: [
          {
            alertId: '40384093843',
            alertStatus: 2,
            pushTime: '2025-01-01T19:00:02+08:00',
            handleTime: '2025-01-01T19:00:02+08:00',
          },
          {
            alertId: '40384093844',
            alertStatus: 2,
            pushTime: '2025-01-01T19:00:02+08:00',
            handleTime: '2025-01-01T19:00:02+08:00',
          },
        ],
      },
    },
  })
  async updateAlertHandlingStatus(
    @Body(new ParseArrayPipe({ items: UpdateAlertHandlingStatusDto }))
    alerts: UpdateAlertHandlingStatusDto[],
  ) {
    await this.confinedSpaceAlertsService.updateHandlingStatus(alerts);
    return {
      code: 10000,
      msg: 'success',
    };
  }
}

