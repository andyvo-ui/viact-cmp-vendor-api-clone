import {
  Controller,
  Post,
  Body,
  HttpStatus,
  ParseArrayPipe,
  UseGuards,
  Patch,
  Param,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiBody,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { UnifiedAlertsService } from '../services/unified-alerts.service';
import { PushAlertDto } from 'src/common/dto/push-alert.dto';
import { UpdateAlertDto } from 'src/common/dto/update-alert.dto';
import { OAuth2Guard } from 'src/auth/guards/oauth2.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { IOAuthUser } from 'src/common/interfaces';
import { CATEGORY_4S_VALUES } from 'src/common/constants/category4s.constant';
import { alertExamples } from '../../../../api-examples/alert.examples';
import { PushAlertVideoDto } from 'src/modules/ai-monitoring/dto/push.alert-video.param.dto';
import { UpdateAlertMediaDto } from '../dto/update-alert-media.dto';

/**
 * Controller for receiving alert data from SP vendor
 * Unified endpoint for all alert categories
 */
@ApiTags('Alerts (v0.12)')
@Controller('alerts')
@UseGuards(OAuth2Guard)
@ApiBearerAuth()
export class UnifiedAlertsController {
  constructor(private readonly unifiedAlertsService: UnifiedAlertsService) {}

  /**
   * Push alert data from SP vendor (unified endpoint)
   * Routes to appropriate service based on category4S
   */
  @Post()
  @ApiOperation({
    summary: 'Push alert data from SP vendor',
    description:
      'Receive alert data from SP vendor and route to appropriate service based on category4S. ' +
      'Supports multiple alert categories: smart-monitoring-device, ai-monitoring, confined-space, lock-key, scaffold-coupler, e-permit, mobile-plant-operation, tower-crane, mewp, digitalised-tracking-system. ' +
      'Request body is an array of alert objects with category4S field.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Alert data successfully processed',
    schema: {
      type: 'object',
      properties: {
        code: { type: 'number', example: 10000 },
        msg: { type: 'string', example: 'success' },
        alertIds: {
          type: 'array',
          items: { type: 'string' },
          example: ['smart-monitoring-device-123', 'ai-monitoring-456'],
          description: 'List of alertIds in format {category4S}-{id}',
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid request data or unsupported category4S',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - Invalid or missing OAuth2 token',
  })
  @ApiBody({
    type: [PushAlertDto],
    examples: alertExamples,
  })
  async pushAlerts(
    @Body(new ParseArrayPipe({ items: PushAlertDto }))
    alerts: PushAlertDto[],
  ) {
    const alertIds = await this.unifiedAlertsService.pushAlerts(alerts);
    return {
      code: 10000,
      msg: 'success',
      alertIds,
    };
  }

  /**
   * Update alert data by alertId (unified endpoint)
   * Routes to appropriate service based on alert category4S
   */
  @Patch(':alertId')
  @ApiOperation({
    summary: 'Update alert data by alertId',
    description:
      "Update a single alert by its alertId. The alert must belong to the authenticated user's site (based on user.siteId or user.cicSiteId). " +
      'Use category4S query parameter to specify which alert category to search first for better performance. ' +
      'Supports updating alert properties and additional properties for all alert categories.',
  })
  @ApiParam({
    name: 'alertId',
    description: 'Unique Alert ID',
    example: '30284930284',
    type: String,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Alert data successfully updated',
    schema: {
      type: 'object',
      properties: {
        code: { type: 'number', example: 10000 },
        msg: { type: 'string', example: 'success' },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Alert not found or user does not have permission to update it',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid request data',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - Invalid or missing OAuth2 token',
  })
  @ApiBody({
    type: UpdateAlertDto,
    examples: {
      UpdateCompleteAlert: {
        summary: 'Complete alert update example',
        value: {
          category4S: 'ai-monitoring',
          siteId: 'CIC_SP1',
          cicSiteId: 1,
          deviceSn: '868655077658237',
          pushAt: '2025-01-06T14:40:16+08:00',
          alertProperties: {
            alertId: '30284930284',
            alertStatus: 0,
            alertType: 'abnormal-body-temperature',
            alertLevel: 0,
            alertMessage: {
              'en-HK': 'Abnormal body temperature',
              'zh-HK': '異常體溫',
              'zh-CN': '异常体温',
            },
            alertTime: '2025-01-06T14:40:16+08:00',
            alertNum: 40,
          },
          additionalProperties: {
            imageUrl: 'https://xxxx.jpeg',
            notifyRecipient: {
              name: 'Mike',
              phone: '65460369',
            },
            triggerPersonnel: {
              id: 'W1001',
              name: 'Iris',
            },
          },
        },
      },
    },
  })
  async updateAlert(
    @Param('alertId') alertId: string,
    @Body() updateDto: UpdateAlertDto,
    @AuthUser() user: IOAuthUser & { cicSiteId?: number },
  ) {
    await this.unifiedAlertsService.updateAlert(
      alertId,
      updateDto,
      user.siteId,
      user.cicSiteId,
      updateDto.category4S,
    );
    return {
      code: 10000,
      msg: 'success',
    };
  }

  @Post('medias')
  @ApiOperation({
    summary: 'Update alert media data',
    description:
      'Update alert media data via cmp alert id (format: {category4S}-{id}). The cmp alert id is returned from the POST /api/v1/alerts endpoint.',
  })
  @ApiBody({
    type: [UpdateAlertMediaDto],
    examples: {
      example1: {
        summary: 'Update alert media',
        value: [
          {
            alertId: 'smart-monitoring-device-123',
            pushTime: '2025-01-01T19:00:02+08:00',
            videoUrl: 'https://example.com/videos/alert-123.mp4',
          },
        ],
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Alert media data successfully updated',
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
    description: 'Invalid request data or invalid cmp alert id format',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Alert not found',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - Invalid or missing OAuth2 token',
  })
  async updateAlertMedias(
    @Body(new ParseArrayPipe({ items: UpdateAlertMediaDto }))
    medias: UpdateAlertMediaDto[],
    @AuthUser() authUser: IOAuthUser,
  ) {
    const { failures } = await this.unifiedAlertsService.updateAlertsMedia(
      medias.map((media) => ({
        cmpAlertId: media.alertId,
        videoUrl: media.videoUrl,
        pushTime: media.pushAt,
      })),
      authUser.siteId,
    );

    return {
      code: 10000,
      msg: 'success',
      failures,
    };
  }
}
