import { Controller, Post, Body, HttpStatus, ParseArrayPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiBody, ApiExcludeController } from '@nestjs/swagger';
import { MobilePlantAlertsService } from '../services/mobile-plant-alerts.service';
import { PushMobilePlantAlertDto } from '../dto/push-ai-alert.dto';
import { PushAlertVideoDto } from '../dto/push-alert-video.dto';
import { UpdateAiAlertHandlingStatusDto } from '../dto/update-ai-alert-handling-status.dto';
import { RequirePermissions } from 'src/common/decorators/permissions.decorator';
import { PERMISSIONS } from 'src/common/constants/permissions.constant';

/**
 * Controller for managing Mobile Plant device alerts
 * Based on AI Monitoring alerts controller
 */
@ApiExcludeController()
@ApiTags('Mobile Plant')
@Controller('measurementTypes/Mobile_Plant')
// @UseGuards(OAuth2Guard, PermissionsGuard)
@ApiBearerAuth()
export class MobilePlantAlertsController {
  constructor(private readonly mobilePlantAlertsService: MobilePlantAlertsService) {}

  /**
   * Push Mobile Plant alert data (batch)
   */
  @Post('alerts')
  @RequirePermissions(PERMISSIONS.MOBILE_PLANT_ALERT.CREATE)
  @ApiOperation({
    summary: 'Push Mobile Plant alert data (16.3HW-MP-003)',
    description:
      'Create Mobile Plant alert data in batch. Each alert must belong to an existing organization identified by siteId or cicSiteId. Request body is an array of alert objects.',
  })
  @ApiBody({
    description: 'Array of Mobile Plant alert objects',
    type: [PushMobilePlantAlertDto],
    examples: {
      example1: {
        summary: 'Too close distance warning',
        value: [
          {
            siteId: '1696483888072',
            deviceSn: 'MP-SN-001',
            pushTime: '2025-04-21T15:41:43+08:00',
            alertId: '434803328403',
            alertType: 'too-close-distance',
            alertLevel: 1,
            alertMessage: {
              'en-HK': 'Too close distance warning',
              'zh-HK': '距離過近警告',
              'zh-CN': '距离过近警告',
            },
            alertTime: '2025-04-21T15:41:43+08:00',
            metadata: {
              notifyRecipient: {
                StaffID: '5743763',
                name: 'Mike',
                phone: '65460369',
              },
              triggerPersonnel: 'Jack',
              imageUrl: 'https://example.com/alert-image.jpeg',
              alertDistance: '10m',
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
    @Body(new ParseArrayPipe({ items: PushMobilePlantAlertDto }))
    alerts: PushMobilePlantAlertDto[],
  ) {
    await this.mobilePlantAlertsService.createBatch(alerts);
    return {
      code: 10000,
      msg: 'success',
    };
  }

  /**
   * Push Mobile Plant alert video data (batch)
   */
  @Post('alertsMedia')
  @RequirePermissions(PERMISSIONS.MOBILE_PLANT_ALERT.UPDATE)
  @ApiOperation({
    summary: 'Push Mobile Plant alert video data (16.4HW-MP-004)',
    description:
      'Attach video evidence to existing Mobile Plant alerts by providing accessible URLs. Supports bulk uploads for multiple alerts in a single request.',
  })
  @ApiBody({
    description: 'Array of Mobile Plant alert video objects',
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
    await this.mobilePlantAlertsService.updateAlertsVideo(videos);
    return {
      code: 10000,
      msg: 'success',
    };
  }

  /**
   * Push Mobile Plant alert handling status (batch)
   */
  @Post('alertsHandlingStatus')
  @RequirePermissions(PERMISSIONS.MOBILE_PLANT_ALERT.UPDATE)
  @ApiOperation({
    summary: 'Push Mobile Plant alert handling status (16.5HW-MP-005)',
    description: 'Update the handling status of multiple Mobile Plant alerts in a single request.',
  })
  @ApiBody({
    description: 'Array of Mobile Plant alert handling status objects',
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
    await this.mobilePlantAlertsService.updateHandlingStatus(alerts);
    return {
      code: 10000,
      msg: 'success',
    };
  }
}
