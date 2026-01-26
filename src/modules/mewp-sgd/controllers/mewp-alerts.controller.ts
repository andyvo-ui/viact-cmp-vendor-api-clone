import { Body, Controller, HttpStatus, ParseArrayPipe, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags, ApiExcludeController } from '@nestjs/swagger';
import { PushMewpAlertDto } from '../dto/push.mewp-alert.dto';
import { MewpAlertsService } from '../services/mewp-alerts.service';
import { UpdateAlertHandlingStatusDto } from 'src/common/dto/update.alert-handling-status.param.dto';

/**
 * Controller for managing MEWP SGD alerts
 * 24.1HW-SGD-001 Push MEWP SGD Alert
 * 24.2HW-SGD-002 Push alert handling status
 */
@ApiExcludeController()
@ApiTags('MEWP SGD Alerts')
@Controller('measurementTypes/MEWP')
@ApiBearerAuth()
export class MewpAlertsController {
  constructor(private readonly mewpAlertsService: MewpAlertsService) {}

  /**
   * Push MEWP SGD alert data (batch operation)
   * 24.1HW-SGD-001 Push MEWP SGD Alert
   */
  @Post('alerts')
  @ApiOperation({
    summary: 'Push MEWP SGD alert data (24.1HW-SGD-001)',
    description:
      'Insert MEWP SGD alert data in batch. Receives real-time alerts from Mobile Elevating Work Platform safety systems, including obstacle detections, battery warnings, and operational violations. Processes structured alerts with tri-level severity classification (0-2) and multilingual messages (EN/SC/TC). Each alert requires either siteId or cicSiteId. Request body is an array of alert objects.',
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
    type: [PushMewpAlertDto],
    examples: {
      Sample01: {
        value: [
          {
            siteId: 'XPC-CMP',
            cicSiteId: 1000000001,
            deviceSn: 'MEWP-SN-0001',
            pushTime: '2025-01-10T15:41:43+08:00',
            alertId: '434803328403',
            alertLevel: 1,
            alertTime: '2025-01-10T15:41:43+08:00',
            alertType: 'low-battery',
            alertMessage: {
              'en-HK': 'Obstacle detected in boom movement path',
              'zh-HK': '在吊臂移動路徑中檢測到障礙物',
              'zh-CN': '在吊臂移动路径中检测到障碍物',
            },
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
    @Body(new ParseArrayPipe({ items: PushMewpAlertDto }))
    alerts: PushMewpAlertDto[],
  ) {
    await this.mewpAlertsService.createBatch(alerts);
    return {
      code: 10000,
      msg: 'success',
    };
  }

  /**
   * Push MEWP SGD alert handling status (batch operation)
   * 24.2HW-SGD-002 Push alert handling status
   */
  @Post('alertsHandlingStatus')
  @ApiOperation({
    summary: 'Push MEWP SGD alert handling status (24.2HW-SGD-002)',
    description:
      'Update the handling status of multiple MEWP SGD alerts in a single request. Accepts an array of alert IDs with their new status (0-Unprocessed, 1-Processing, 2-Processed) and timestamps. handleTime is required when status is 2 (Processed). Ensures accurate tracking of response times and workflow state synchronization for MEWP-related alerts.',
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
            pushTime: '2025-01-10T19:00:02+08:00',
            handleTime: '2025-01-10T19:05:02+08:00',
          },
          {
            alertId: '40384093844',
            alertStatus: 1,
            pushTime: '2025-01-10T19:00:02+08:00',
          },
        ],
      },
    },
  })
  async updateAlertHandlingStatus(
    @Body(new ParseArrayPipe({ items: UpdateAlertHandlingStatusDto }))
    alerts: UpdateAlertHandlingStatusDto[],
  ) {
    await this.mewpAlertsService.updateHandlingStatus(alerts);
    return {
      code: 10000,
      msg: 'success',
    };
  }
}


