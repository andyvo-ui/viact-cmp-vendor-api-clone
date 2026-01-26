import { Body, Controller, HttpStatus, ParseArrayPipe, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags, ApiExcludeController } from '@nestjs/swagger';
import { PushOtherAlertDto } from '../dto/push.other-alert.dto';
import { AlertsService } from '../services/alerts.service';
import { UpdateAlertHandlingStatusDto } from 'src/common/dto/update.alert-handling-status.param.dto';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';

/**
 * Controller for managing generic alerts
 * Used for alerts that are not defined as specific alerts of any existing device
 */
@ApiExcludeController()
@ApiTags('Other Alerts')
@Controller('measurementTypes/other')
@ApiBearerAuth()
export class AlertsController {
  constructor(private readonly alertsService: AlertsService) { }

  /**
   * Push generic alert data (batch operation)
   */
  @Post('alerts')
  @ApiOperation({
    summary: 'Push generic alert data',
    description:
      'Insert generic alert data in batch. Used for alerts that are not mapped to a specific device type. Supports tri-level severity classification (0-2) and multilingual messages (EN/SC/TC). Each alert requires either siteId or cicSiteId. Request body is an array of alert objects.',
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
    type: [PushOtherAlertDto],
    examples: {
      Sample01: {
        value: [
          {
            siteId: 'XPC-CMP',
            cicSiteId: 1000000001,
            deviceSn: 'OTHER-SRC-0001',
            pushTime: '2025-01-10T15:41:43+08:00',
            alertId: '434803328403',
            alertLevel: 1,
            alertTime: '2025-01-10T15:41:43+08:00',
            alertMessage: {
              'en-HK': 'Generic safety alert message',
              'zh-HK': '通用安全警報訊息',
              'zh-CN': '通用安全警报信息',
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
    @Body(new ParseArrayPipe({ items: PushOtherAlertDto }))
    alerts: PushOtherAlertDto[],
    @AuthUser() user: AuthUserType,
  ) {
    // update all cicSiteId and siteId of each alert by authorized user's site
    alerts.forEach((alert) => {
      alert.cicSiteId = user.cicSiteId;
      alert.siteId = user.siteId;
    });

    await this.alertsService.createBatch(alerts);
    return {
      code: 10000,
      msg: 'success',
    };
  }

  /**
   * Push generic alert handling status (batch operation)
   */
  @Post('alertsHandlingStatus')
  @ApiOperation({
    summary: 'Push generic alert handling status',
    description:
      'Update the handling status of multiple generic alerts in a single request. Accepts an array of alert IDs with their new status (0-Unprocessed, 1-Processing, 2-Processed) and timestamps. handleTime is required when status is 2 (Processed).',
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
    await this.alertsService.updateHandlingStatus(alerts);
    return {
      code: 10000,
      msg: 'success',
    };
  }
}
