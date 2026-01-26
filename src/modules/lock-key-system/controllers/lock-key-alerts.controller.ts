import { Controller, Post, Body, HttpStatus, ParseArrayPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiBody, ApiExcludeController } from '@nestjs/swagger';
import { LockKeyAlertsService } from '../services/lock-key-alerts.service';
import { PushAlertDto } from '../dto/push.alert.param.dto';
import { UpdateAlertHandlingStatusDto } from 'src/common/dto/update.alert-handling-status.param.dto';

/**
 * Controller for managing Lock & Key device alerts
 * 19.3HW-ELK-003 Push alerts data
 */
@ApiExcludeController()
@ApiTags('Lock & Key System')
@Controller('measurementTypes/Lock_and_Key')
@ApiBearerAuth()
export class LockKeyAlertsController {
  constructor(private readonly lockKeyAlertsService: LockKeyAlertsService) {}

  /**
   * Push Lock & Key alert data (batch operation)
   * 19.3HW-ELK-003 Push alerts data
   */
  @Post('alerts')
  @ApiOperation({
    summary: 'Push Lock & Key alert data (19.3HW-ELK-003)',
    description:
      'Insert Lock & Key device alert data in batch. Receives real-time security alerts from electronic lock systems in hazardous areas, including access attempts, equipment faults, and maintenance alerts. Processes structured reports with operator details, severity levels (0-2), and multilingual messages (EN/SC/TC). Captures 9 alert types from low battery warnings to mechanical failures. Each alert requires either siteId or cicSiteId. Request body is an array of alert objects.',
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
            deviceSn: 'HCMJAE91J00061266',
            pushTime: '2025-04-21T15:41:43+08:00',
            alertId: '434803328403',
            alertLevel: 0,
            alertTime: '2025-04-21T15:41:43+08:00',
            alertType: 'low-battery',
            alertMessage: {
              'en-HK': 'Low battery power',
              'zh-HK': '低電量',
              'zh-CN': '低电量',
            },
            metadata: {
              notifyRecipient: {
                StaffID: '5743763',
                name: 'Mike',
                phone: '65460369',
              },
            },
          },
          {
            siteId: 'XPC-CMP',
            cicSiteId: 1000000001,
            deviceSn: 'HCMJAE91J00061267',
            pushTime: '2025-04-21T15:41:43+08:00',
            alertId: '434803328405',
            alertLevel: 1,
            alertTime: '2025-04-21T15:41:43+08:00',
            alertType: 'low-battery',
            alertMessage: {
              'en-HK': 'Low battery power',
              'zh-HK': '低電量',
              'zh-CN': '低电量',
            },
            metadata: {
              notifyRecipient: {
                StaffID: '5743762',
                name: 'Jack',
                phone: '65460440',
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
    await this.lockKeyAlertsService.createBatch(alerts);
    return {
      code: 10000,
      msg: 'success',
    };
  }

  /**
   * Push alert handling status (batch operation)
   * 19.4HW-ELK-004 Push alert handling status (optional)
   */
  @Post('alertsHandlingStatus')
  @ApiOperation({
    summary: 'Push alert handling status (19.4HW-ELK-004)',
    description:
      'Update the handling status of multiple alerts in a single request. Accepts an array of alert IDs with their new status (0-Unprocessed, 1-Processing, 2-Processed) and timestamps. handleTime is required when status is 2 (Processed). Ensures accurate tracking of response times and workflow state synchronization.',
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
    await this.lockKeyAlertsService.updateHandlingStatus(alerts);
    return {
      code: 10000,
      msg: 'success',
    };
  }
}

