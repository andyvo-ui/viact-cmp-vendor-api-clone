import { Body, Controller, HttpStatus, ParseArrayPipe, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags, ApiExcludeController } from '@nestjs/swagger';
import { PushDigitalTrackingAlertDto } from '../dto/push.digital-tracking-alert.dto';
import { DigitalTrackingAlertsService } from '../services/digital-tracking-alerts.service';
import { UpdateAlertHandlingStatusDto } from 'src/common/dto/update.alert-handling-status.param.dto';

/**
 * Controller for managing Digital Tracking System alerts
 * 21.3SW-DTS-003 Push alerts data
 * 21.4SW-DTS-004 Push alert handling status
 */
@ApiExcludeController()
@ApiTags('Digital Tracking System Alerts')
@Controller('')
@ApiBearerAuth()
export class DigitalTrackingAlertsController {
  constructor(private readonly digitalTrackingAlertsService: DigitalTrackingAlertsService) {}

  /**
   * Push Digital Tracking alert data (batch operation)
   * 21.3SW-DTS-003 Push alerts data
   */
  @Post('measurementTypes/Digitalised_Tracking_System/alerts')
  @ApiOperation({
    summary: 'Push Digital Tracking alert data (21.3SW-DTS-003)',
    description:
      'Insert Digital Tracking alert data in batch. Receives real-time alerts related to tool and equipment tracking, including status changes, safety warnings, and compliance events. Processes structured reports with operator details, severity levels (0-2), and multilingual messages (EN/SC/TC). Each alert requires either siteId or cicSiteId. Request body is an array of alert objects.',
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
    type: [PushDigitalTrackingAlertDto],
    examples: {
      Sample01: {
        value: [
          {
            siteId: 'XPC-CMP',
            cicSiteId: 1000000001,
            deviceSn: '9125-0007',
            pushTime: '2025-01-10T15:41:43+08:00',
            alertId: '434803328403',
            alertLevel: 1,
            alertTime: '2025-01-10T15:41:43+08:00',
            alertType: '1',
            alertMessage: {
              'en-HK': 'Equipment certificate expiring in 7 days',
              'zh-HK': '設備證書將於7日後到期',
              'zh-CN': '设备证书将于7日后到期',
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
    @Body(new ParseArrayPipe({ items: PushDigitalTrackingAlertDto }))
    alerts: PushDigitalTrackingAlertDto[],
  ) {
    await this.digitalTrackingAlertsService.createBatch(alerts);
    return {
      code: 10000,
      msg: 'success',
    };
  }

  /**
   * Push Digital Tracking alert handling status (batch operation)
   * 21.4SW-DTS-004 Push alert handling status
   */
  @Post('measurementTypes/Digitalised_Tracking_System/alertsHandlingStatus')
  @ApiOperation({
    summary: 'Push Digital Tracking alert handling status (21.4SW-DTS-004)',
    description:
      'Update the handling status of multiple Digital Tracking alerts in a single request. Accepts an array of alert IDs with their new status (0-Unprocessed, 1-Processing, 2-Processed) and timestamps. handleTime is required when status is 2 (Processed). Ensures accurate tracking of response times and workflow state synchronization for equipment-related alerts.',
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
            handleTime: '2025-01-10T19:00:02+08:00',
          },
          {
            alertId: '40384093844',
            alertStatus: 2,
            pushTime: '2025-01-10T19:00:02+08:00',
            handleTime: '2025-01-10T19:00:02+08:00',
          },
        ],
      },
    },
  })
  async updateAlertHandlingStatus(
    @Body(new ParseArrayPipe({ items: UpdateAlertHandlingStatusDto }))
    alerts: UpdateAlertHandlingStatusDto[],
  ) {
    await this.digitalTrackingAlertsService.updateHandlingStatus(alerts);
    return {
      code: 10000,
      msg: 'success',
    };
  }
}
