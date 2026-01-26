import { Controller, Post, Body, HttpStatus, ParseArrayPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiBody, ApiExcludeController } from '@nestjs/swagger';
import { TowerCraneAlertsService } from '../services/tower-crane-alerts.service';
import { PushTowerCraneAlertDto } from '../dto/push-ai-alert.dto';
import { PushAlertVideoDto } from '../dto/push-alert-video.dto';
import { UpdateAiAlertHandlingStatusDto } from '../dto/update-ai-alert-handling-status.dto';
import { RequirePermissions } from 'src/common/decorators/permissions.decorator';
import { PERMISSIONS } from 'src/common/constants/permissions.constant';

/**
 * Controller for managing Tower Crane device alerts
 * Based on AI Monitoring alerts controller
 */
@ApiExcludeController()
@ApiTags('Tower Crane')
@Controller('measurementTypes/Tower_Crane')
// @UseGuards(OAuth2Guard, PermissionsGuard)
@ApiBearerAuth()
export class TowerCraneAlertsController {
  constructor(private readonly towerCraneAlertsService: TowerCraneAlertsService) {}

  /**
   * Push Tower Crane alert data (batch)
   */
  @Post('alerts')
  @RequirePermissions(PERMISSIONS.TOWER_CRANE_ALERT.CREATE)
  @ApiOperation({
    summary: 'Push Tower Crane alert data (15.3HW-TC-003)',
    description:
      'Create Tower Crane alert data in batch. Each alert must belong to an existing organization identified by siteId or cicSiteId. Request body is an array of alert objects.',
  })
  @ApiBody({
    description: 'Array of Tower Crane alert objects',
    type: [PushTowerCraneAlertDto],
    examples: {
      example1: {
        summary: 'Single alert with siteId',
        value: [
          {
            siteId: '1696483888072',
            deviceSn: 'HCMJAE91J00061266',
            pushTime: '2025-04-21T15:41:43+08:00',
            alertId: '434803328403',
            alertType: 'people-in-lifting-range',
            alertLevel: 0,
            alertMessage: {
              'en-HK': 'There are people in the lifting range',
              'zh-HK': '起重範圍內有人員',
              'zh-CN': '起重范围内有人员',
            },
            alertTime: '2025-04-21T15:41:43+08:00',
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
  async pushAlerts(
    @Body(new ParseArrayPipe({ items: PushTowerCraneAlertDto }))
    alerts: PushTowerCraneAlertDto[],
  ) {
    await this.towerCraneAlertsService.createBatch(alerts);
    return {
      code: 10000,
      msg: 'success',
    };
  }

  /**
   * Push Tower Crane alert video data (batch)
   */
  @Post('alertsMedia')
  @RequirePermissions(PERMISSIONS.TOWER_CRANE_ALERT.UPDATE)
  @ApiOperation({
    summary: 'Push Tower Crane alert video data (15.4HW-TC-004)',
    description:
      'Attach video evidence to existing Tower Crane alerts by providing accessible URLs. Supports bulk uploads for multiple alerts in a single request.',
  })
  @ApiBody({
    description: 'Array of Tower Crane alert video objects',
    type: [PushAlertVideoDto],
    examples: {
      example1: {
        summary: 'Single alert video',
        value: [
          {
            alertId: '40384093843',
            pushTime: '2025-01-01T19:00:02+08:00',
            videoUrl: 'https://example.com/videos/alert-40384093843.mp4',
          },
        ],
      },
      example2: {
        summary: 'Multiple alert videos',
        value: [
          {
            alertId: '40384093843',
            pushTime: '2025-01-01T19:00:02+08:00',
            videoUrl: 'https://example.com/videos/alert-40384093843.mp4',
          },
          {
            alertId: '40384093844',
            pushTime: '2025-01-01T19:05:15+08:00',
            videoUrl: 'https://example.com/videos/alert-40384093844.avi',
          },
          {
            alertId: '40384093845',
            pushTime: '2025-01-01T19:10:30+08:00',
            videoUrl: 'https://example.com/videos/alert-40384093845.wmv',
          },
        ],
      },
    },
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
    await this.towerCraneAlertsService.updateAlertsVideo(videos);
    return {
      code: 10000,
      msg: 'success',
    };
  }

  /**
   * Push Tower Crane alert handling status (batch)
   */
  @Post('alertsHandlingStatus')
  @RequirePermissions(PERMISSIONS.TOWER_CRANE_ALERT.UPDATE)
  @ApiOperation({
    summary: 'Push Tower Crane alert handling status (15.5HW-TC-005)',
    description: 'Update the handling status of multiple Tower Crane alerts in a single request.',
  })
  @ApiBody({
    description: 'Array of Tower Crane alert handling status objects',
    type: [UpdateAiAlertHandlingStatusDto],
    examples: {
      Sample01: {
        summary: 'Multiple alerts status update',
        value: [
          {
            alertId: '40384093843',
            alertStatus: 0,
            pushTime: '2025-01-01T19:00:02+08:00',
          },
          {
            alertId: '40384093844',
            alertStatus: 1,
            pushTime: '2025-01-01T19:05:15+08:00',
          },
          {
            alertId: '40384093845',
            alertStatus: 2,
            pushTime: '2025-01-01T19:10:30+08:00',
            handleTime: '2025-01-01T19:35:00+08:00',
          },
        ],
      },
    },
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
    await this.towerCraneAlertsService.updateHandlingStatus(alerts);
    return {
      code: 10000,
      msg: 'success',
    };
  }
}
