import {
  Controller,
  Post,
  Body,
  HttpStatus,
  UseGuards,
  ValidationPipe,
  ParseArrayPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiBody, ApiExcludeController } from '@nestjs/swagger';
import { SmartMonitoringAlertsService } from '../services/smart-monitoring-alerts.service';
import { OAuth2Guard } from 'src/auth/guards/oauth2.guard';
import { PermissionGuard } from 'src/auth/guards/permission.guard';
import { RequirePermissions } from 'src/common/decorators/permissions.decorator';
import { PERMISSIONS } from 'src/common/constants/permissions.constant';
import { UpdateAlertHandlingStatusDto } from 'src/common/dto/update.alert-handling-status.param.dto';
import { PushAlertDto } from '../dto/push.alert.param.dto';

/**
 * Controller for managing Smart Monitoring Device Alert data
 */
@ApiExcludeController()
@ApiTags('Smart Monitoring')
@Controller('measurementTypes/Smart_Monitoring_Device')
// @UseGuards(OAuth2Guard, PermissionsGuard)
@ApiBearerAuth()
export class SmartMonitoringAlertsController {
  constructor(private readonly smartMonitoringAlertsService: SmartMonitoringAlertsService) {}

  /**
   * Push alert data (batch operation)
   */
  @Post('alerts')
  @RequirePermissions(PERMISSIONS.SMART_MONITORING_DEVICE_ALERT.CREATE)
  @ApiOperation({
    summary: 'Push alert data (CIC 14.3HW-SW-003)',
    description:
      'Insert smart monitoring device alert data in batch. Each alert requires either siteId or cicSiteId. Request body is an array of alert objects.',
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
  @ApiBody({
    type: [PushAlertDto],
    examples: {
      Sample01: {
        value: [
          {
            siteId: 'XPC-CMP',
            cicSiteId: 1000000001,
            deviceSn: 'DEV-SN-12345',
            pushTime: '2024-12-04T10:30:00Z',
            alertId: 'ALERT-20241204-001',
            alertType: 'abnormal-body-temperature',
            alertLevel: 0,
            alertMessage: {
              'en-HK': 'There are people in the lifting range',
              'zh-HK': '起重範圍內有人員',
              'zh-CN': '起重范围内有人员',
            },
            alertTime: '2024-12-04T10:30:00Z',
            alertNum: 150.5,
            metadata: {
              notifyRecipient: {
                StaffID: '5743763',
                name: 'Mike',
                phone: '65460369',
              },
              triggerPersonnel: {
                id: 'W1001',
                name: 'Jack',
              },
              imageUrl: 'https://xxxx.jpeg',
            },
          },
        ],
      },
    },
  })
  async pushAlerts(@Body(new ParseArrayPipe({ items: PushAlertDto })) alerts: PushAlertDto[]) {
    await this.smartMonitoringAlertsService.createBatch(alerts);
    return {
      code: 10000,
      msg: 'success',
    };
  }

  /**
   * Push alert handling status (batch operation)
   * CIC 14.4HW-SW-004 Push alert handling status
   */
  @Post('alertsHandlingStatus')
  // @RequirePermissions(PERMISSIONS.SMART_MONITORING_DEVICE_ALERT.UPDATE)
  @ApiOperation({
    summary: 'Push alert handling status (CIC 14.4HW-SW-004)',
    description:
      'Update the handling status of multiple alerts in a single request. Accepts an array of alert IDs with their new status (Unprocessed/Processing/Processed) and timestamps. The endpoint requires a handleTime for completed alerts.',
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
  @ApiBody({
    type: [UpdateAlertHandlingStatusDto],
    examples: {
      Sample01: {
        value: [
          {
            alertId: 'ALERT-20241204-001',
            alertStatus: 1,
            pushTime: '2024-12-04T10:30:00Z',
            handleTime: '2024-12-04T10:30:00Z',
          },
        ],
      },
    },
  })
  async pushAlertsHandlingStatus(
    @Body(new ParseArrayPipe({ items: UpdateAlertHandlingStatusDto }))
    alerts: UpdateAlertHandlingStatusDto[],
  ) {
    await this.smartMonitoringAlertsService.updateHandlingStatus(alerts);
    return {
      code: 10000,
      msg: 'success',
    };
  }
}
