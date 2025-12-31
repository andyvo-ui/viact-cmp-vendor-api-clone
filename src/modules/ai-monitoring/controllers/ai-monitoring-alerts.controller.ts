import {
  Controller,
  Post,
  Body,
  HttpStatus,
  ParseArrayPipe,
  UseGuards,
  Inject,
  Logger,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiBody } from '@nestjs/swagger';
import { AiMonitoringAlertsService } from '../services/ai-monitoring-alerts.service';
import { PushAiAlertDto } from '../dto/push.ai-alert.param.dto';
import { PushAlertVideoDto } from '../dto/push.alert-video.param.dto';
import { UpdateAiAlertHandlingStatusDto } from '../dto/update.ai-alert-handling-status.param.dto';
import { OAuth2Guard } from 'src/auth/guards/oauth2.guard';
import { RequirePermissions } from 'src/common/decorators/permissions.decorator';
import { PERMISSIONS } from 'src/common/constants/permissions.constant';
import { PermissionGuard } from 'src/auth/guards/permission.guard';
import { SitesService } from 'src/modules/sites/sites.service';
import { IOAuthUser } from 'src/common/interfaces';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';

import {
  QUEUE_MESSAGE_PATTERNS,
  AI_MONITORING_MESSAGE_TYPES,
} from 'src/common/constants/message-patterns.constant';
import { IMessageBroker } from 'src/common/interfaces/message-broker.interface';

/**
 * Controller for managing AI Monitoring device alerts
 * API 17.3HW-AC-003 Push alerts data
 */
@ApiTags('AI Monitoring')
@Controller('measurementTypes/AI_Monitoring')
@ApiBearerAuth()
export class AiMonitoringAlertsController {
  private readonly logger = new Logger(AiMonitoringAlertsController.name);

  constructor(
    private readonly aiMonitoringAlertsService: AiMonitoringAlertsService,
    private readonly sitesService: SitesService,
    @Inject('MESSAGE_BROKER')
    private readonly messageBroker: IMessageBroker,
  ) {}

  /**
   * Push AI Monitoring alert data (batch)
   * API 17.3HW-AC-003 Push alerts data
   */
  @UseGuards(OAuth2Guard)
  @RequirePermissions(PERMISSIONS.AI_MONITORING_ALERT?.CREATE)
  @Post('alerts')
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
  @ApiBody({
    type: [PushAiAlertDto],
    examples: {
      Sample01: {
        value: [
          {
            siteId: 'XPC-CMP',
            cicSiteId: 1000000001,
            deviceSn: 'DEV-SN-12345',
            pushTime: '2024-12-04T10:30:00Z',
            alertId: 'ALERT-20241204-001',
            alertType: 'smoking-behaviour',
            alertLevel: 0,
            alertMessage: {
              'en-HK': 'Smoking behaviour detected',
              'zh-HK': '檢測到吸煙行為',
              'zh-CN': '检测到吸烟行为',
            },
            alertTime: '2024-12-04T10:30:00Z',
            alertNum: 150.5,
            metadata: {
              notifyRecipient: {
                StaffID: '5743763',
                name: 'Mike',
                phone: '65460369',
              },
              triggerPersonnel: 'Jack',
              imageUrl: 'https://xxxx.jpeg',
            },
          },
        ],
      },
    },
  })
  async pushAlerts(
    @Body(new ParseArrayPipe({ items: PushAiAlertDto })) alerts: PushAiAlertDto[],
    @AuthUser() authUser: IOAuthUser,
  ) {
    // validate all data must be in the authorized user's site
    await this.sitesService.isAllDataInsertForUsersSites(
      alerts.map((dto) => {
        return { siteId: dto.siteId, cicSiteId: dto.cicSiteId };
      }),
      [authUser.siteId],
    );

    await this.aiMonitoringAlertsService.createBatch(alerts, authUser.siteId);
    return {
      code: 10000,
      msg: 'success',
    };
  }

  /**
   * Push AI Monitoring alert video data (batch)
   * API 17.4HW-AC-004 Push alert video data
   */
  @UseGuards(OAuth2Guard, PermissionGuard)
  @RequirePermissions(PERMISSIONS.AI_MONITORING_ALERT?.UPDATE)
  @Post('alertsMedia')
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
  @ApiBody({
    type: [PushAlertVideoDto],
    examples: {
      Sample01: {
        value: [
          {
            alertId: 'ALERT-20241204-001',
            pushTime: '2024-12-04T10:30:00Z',
            videoUrl: 'https://xxxx.jpeg',
          },
        ],
      },
    },
  })
  async pushAlertVideos(
    @Body(new ParseArrayPipe({ items: PushAlertVideoDto })) videos: PushAlertVideoDto[],
    @AuthUser() authUser: IOAuthUser,
  ) {
    await this.aiMonitoringAlertsService.updateAlertsVideo(videos, authUser.siteId);
    return {
      code: 10000,
      msg: 'success',
    };
  }

  /**
   * Push AI Monitoring alert handling status (batch)
   * API 17.6HW-AC-006 Push alert handling status
   */
  @UseGuards(OAuth2Guard, PermissionGuard)
  @RequirePermissions(PERMISSIONS.AI_MONITORING_ALERT?.UPDATE)
  @Post('alertsHandlingStatus')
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
  @ApiBody({
    type: [UpdateAiAlertHandlingStatusDto],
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
    @Body(new ParseArrayPipe({ items: UpdateAiAlertHandlingStatusDto }))
    alerts: UpdateAiAlertHandlingStatusDto[],
    @AuthUser() authUser: IOAuthUser,
  ) {
    await this.aiMonitoringAlertsService.updateHandlingStatus(alerts, authUser.siteId);
    return {
      code: 10000,
      msg: 'success',
    };
  }
}
