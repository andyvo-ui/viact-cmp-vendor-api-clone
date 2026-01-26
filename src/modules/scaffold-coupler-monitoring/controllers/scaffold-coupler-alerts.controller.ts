import { Body, Controller, HttpStatus, ParseArrayPipe, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags, ApiExcludeController } from '@nestjs/swagger';
import { PushScaffoldCouplerAlertDto } from '../dto/push.scaffold-coupler-alert.dto';
import { ScaffoldCouplerAlertsService } from '../services/scaffold-coupler-alerts.service';
import { UpdateAlertHandlingStatusDto } from 'src/common/dto/update.alert-handling-status.param.dto';

/**
 * Controller for managing Scaffold Coupler alerts
 * 23.3HW-SCF-003 Push alerts data
 * 23.4HW-SCF-004 Push alert handling status
 */
@ApiExcludeController()
@ApiTags('Scaffold Coupler Monitoring')
@Controller('')
@ApiBearerAuth()
export class ScaffoldCouplerAlertsController {
  constructor(private readonly scaffoldCouplerAlertsService: ScaffoldCouplerAlertsService) {}

  /**
   * Push Scaffold Coupler alert data (batch operation)
   * 23.3HW-SCF-003 Push alerts data
   */
  @Post('measurementTypes/Scaffold_Coupler/alerts')
  @ApiOperation({
    summary: 'Push Scaffold Coupler alert data (23.3HW-SCF-003)',
    description:
      'Insert Scaffold Coupler alert data in batch. Receives real-time structural safety alerts from scaffold coupler sensors, including overload conditions and detachment risks. Each alert requires either siteId or cicSiteId. Request body is an array of alert objects.',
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
    type: [PushScaffoldCouplerAlertDto],
    examples: {
      Sample01: {
        value: [
          {
            siteId: 'XPC-CMP',
            cicSiteId: 1000000001,
            deviceSn: 'SCF-0001',
            pushTime: '2025-01-10T15:41:43+08:00',
            alertId: 'SCF-ALERT-0001',
            alertLevel: 1,
            alertTime: '2025-01-10T15:41:43+08:00',
            alertType: '1',
            alertMessage: {
              'en-HK': 'Scaffold coupler overload detected',
              'zh-HK': '檢測到腳手架扣件超載',
              'zh-CN': '检测到脚手架扣件超载',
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
    @Body(new ParseArrayPipe({ items: PushScaffoldCouplerAlertDto }))
    alerts: PushScaffoldCouplerAlertDto[],
  ) {
    await this.scaffoldCouplerAlertsService.createBatch(alerts);
    return {
      code: 10000,
      msg: 'success',
    };
  }

  /**
   * Push Scaffold Coupler alert handling status (batch operation)
   * 23.4HW-SCF-004 Push alert handling status
   */
  @Post('measurementTypes/Scaffold_Coupler/alertsHandlingStatus')
  @ApiOperation({
    summary: 'Push Scaffold Coupler alert handling status (23.4HW-SCF-004)',
    description:
      'Update the handling status of multiple Scaffold Coupler alerts in a single request. Accepts an array of alert IDs with their new status (0-Unprocessed, 1-Processing, 2-Processed) and timestamps. handleTime is required when status is 2 (Processed).',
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
            alertId: 'SCF-ALERT-0001',
            alertStatus: 2,
            pushTime: '2025-01-10T19:00:02+08:00',
            handleTime: '2025-01-10T19:05:02+08:00',
          },
        ],
      },
    },
  })
  async updateAlertHandlingStatus(
    @Body(new ParseArrayPipe({ items: UpdateAlertHandlingStatusDto }))
    alerts: UpdateAlertHandlingStatusDto[],
  ) {
    await this.scaffoldCouplerAlertsService.updateHandlingStatus(alerts);
    return {
      code: 10000,
      msg: 'success',
    };
  }
}


