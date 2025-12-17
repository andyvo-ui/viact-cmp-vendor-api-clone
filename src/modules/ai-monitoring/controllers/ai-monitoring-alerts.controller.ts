import { Controller, Post, Body, HttpStatus, ParseArrayPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AiMonitoringAlertsService } from '../services/ai-monitoring-alerts.service';
import { PushAiAlertDto } from '../dto/push.ai-alert.param.dto';
import { PushAlertVideoDto } from '../dto/push.alert-video.param.dto';
import { UpdateAiAlertHandlingStatusDto } from '../dto/update.ai-alert-handling-status.param.dto';

/**
 * Controller for managing AI Monitoring device alerts
 * API 17.3HW-AC-003 Push alerts data
 */
@ApiTags('AI Monitoring Alerts')
@Controller('measurementTypes/AI_Monitoring')
// @UseGuards(OAuth2Guard, PermissionsGuard)
@ApiBearerAuth()
export class AiMonitoringAlertsController {
  constructor(private readonly aiMonitoringAlertsService: AiMonitoringAlertsService) {}

  /**
   * Push AI Monitoring alert data (batch)
   * API 17.3HW-AC-003 Push alerts data
   */
  @Post('alerts')
  // @RequirePermissions(PERMISSIONS.AI_MONITORING_ALERT?.CREATE ?? PERMISSIONS.SMART_MONITORING_ALERT.CREATE)
  @ApiOperation({
    summary: 'Push AI Monitoring alert data (17.3HW-AC-003)',
    description:
      'Create AI Monitoring alert data in batch. This API receives real-time alerts from AI-powered driver monitoring systems, capturing dangerous behaviours like fatigue, phone use, and smoking. Each alert must belong to an existing organization identified by siteId or cicSiteId. Request body is an array of alert objects.',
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
  async pushAlerts(@Body(new ParseArrayPipe({ items: PushAiAlertDto })) alerts: PushAiAlertDto[]) {
    await this.aiMonitoringAlertsService.createBatch(alerts);
    return {
      code: 10000,
      msg: 'success',
    };
  }

  /**
   * Push AI Monitoring alert video data (batch)
   * API 17.4HW-AC-004 Push alert video data
   */
  @Post('alertsMedia')
  // @RequirePermissions(PERMISSIONS.AI_MONITORING_ALERT?.UPDATE ?? PERMISSIONS.SMART_MONITORING_ALERT.UPDATE)
  @ApiOperation({
    summary: 'Push AI Monitoring alert video data (17.4HW-AC-004)',
    description:
      'Attach video evidence to existing alerts by providing accessible URLs. Supports bulk uploads for multiple alerts in a single request, linking video evidence (mp4/avi/wmv/rmvb formats) to specific alert IDs with precise ISO 8601 timestamps. New video will replace existing video if alert already has one.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Video data successfully attached to alerts',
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
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Alert not found',
  })
  async pushAlertVideos(
    @Body(new ParseArrayPipe({ items: PushAlertVideoDto })) videos: PushAlertVideoDto[],
  ) {
    await this.aiMonitoringAlertsService.updateAlertsVideo(videos);
    return {
      code: 10000,
      msg: 'success',
    };
  }

  /**
   * Push AI Monitoring alert handling status (batch)
   * API 17.6HW-AC-006 Push alert handling status
   */
  @Post('alertsHandlingStatus')
  // @RequirePermissions(PERMISSIONS.AI_MONITORING_ALERT?.UPDATE ?? PERMISSIONS.SMART_MONITORING_ALERT.UPDATE)
  @ApiOperation({
    summary: 'Push AI Monitoring alert handling status (17.6HW-AC-006)',
    description:
      'Update the handling status of multiple alerts in a single request. Accepts an array of alert IDs with their new status (Unprocessed/Processing/Processed) and timestamps. The endpoint requires a handleTime for completed alerts (status 2), ensuring accurate tracking of response times and workflow state synchronization across systems.',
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
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Alert not found',
  })
  async pushAlertsHandlingStatus(
    @Body(new ParseArrayPipe({ items: UpdateAiAlertHandlingStatusDto }))
    alerts: UpdateAiAlertHandlingStatusDto[],
  ) {
    await this.aiMonitoringAlertsService.updateHandlingStatus(alerts);
    return {
      code: 10000,
      msg: 'success',
    };
  }
}
