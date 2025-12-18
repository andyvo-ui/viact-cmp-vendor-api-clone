import {
  Controller,
  Post,
  Body,
  HttpStatus,
  UseGuards,
  ValidationPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { SmartMonitoringAlertsService } from '../services/smart-monitoring-alerts.service';
import { OAuth2Guard } from 'src/auth/guards/oauth2.guard';
import { PermissionsGuard } from 'src/auth/guards/permissions.guard';
import { RequirePermissions } from 'src/common/decorators/permissions.decorator';
import { PERMISSIONS } from 'src/common/constants/permissions.constant';
import { PushAlertsBatchDto } from '../dto/push.alerts-batch.param.dto';
import { UpdateAlertHandlingStatusDto } from 'src/common/dto/update.alert-handling-status.param.dto';

/**
 * Controller for managing Smart Monitoring Device Alert data
 */
@ApiTags('Smart Monitoring')
@Controller('measurementTypes/Smart_Monitoring_Device')
// @UseGuards(OAuth2Guard, PermissionsGuard)
@ApiBearerAuth()
export class SmartMonitoringAlertsController {
  constructor(
    private readonly smartMonitoringAlertsService: SmartMonitoringAlertsService,
  ) { }

  /**
   * Push alert data (batch operation)
   */
  @Post('alerts')
  @RequirePermissions(PERMISSIONS.SMART_MONITORING_DEVICE_ALERT.CREATE)
  @ApiOperation({
    summary: 'Push alert data (CIC 14.3HW-SW-003)',
    description: 'Insert smart monitoring device alert data in batch. Each alert requires either siteId or cicSiteId. Request body is an array of alert objects.',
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
  async pushAlerts(@Body() alerts: PushAlertsBatchDto) {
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
    description: 'Update the handling status of multiple alerts in a single request. Accepts an array of alert IDs with their new status (Unprocessed/Processing/Processed) and timestamps. The endpoint requires a handleTime for completed alerts.',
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
  async pushAlertsHandlingStatus(
    @Body(new ValidationPipe({ transform: true, whitelist: true, forbidNonWhitelisted: true }))
    alerts: UpdateAlertHandlingStatusDto[]
  ) {
    await this.smartMonitoringAlertsService.updateHandlingStatus(alerts);
    return {
      code: 10000,
      msg: 'success',
    };
  }
}

