import { Controller, Post, Body, HttpStatus, ParseArrayPipe, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiBody, ApiExcludeController } from '@nestjs/swagger';
import { AiMonitoringMeasurementsService } from '../services/ai-monitoring-measurements.service';
import { PushAiMonitoringMeasurementDto } from '../dto/push.ai-monitoring-measurement.param.dto';
import { RequirePermissions } from 'src/common/decorators/permissions.decorator';
import { PERMISSIONS } from 'src/common/constants/permissions.constant';
import { OAuth2Guard } from 'src/auth/guards/oauth2.guard';
import { PermissionGuard } from 'src/auth/guards/permission.guard';
import { IOAuthUser } from 'src/common/interfaces';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { SitesService } from 'src/modules/sites/sites.service';

/**
 * Controller for managing AI Monitoring device measurements
 * 17.2HW-AC-002 Push measurements data
 */
@ApiExcludeController()
@ApiTags('AI Monitoring')
@Controller('measurementTypes/AI_Monitoring/measurements')
@ApiBearerAuth()
export class AiMonitoringMeasurementsController {
  constructor(
    private readonly aiMonitoringMeasurementsService: AiMonitoringMeasurementsService,
    private readonly sitesService: SitesService,
  ) {}

  /**
   * Push AI Monitoring measurement data (batch operation)
   * 17.2HW-AC-002 Push measurements data
   */
  @UseGuards(OAuth2Guard, PermissionGuard)
  @RequirePermissions(PERMISSIONS.AI_MONITORING_MEASUREMENT.CREATE)
  @Post()
  @ApiOperation({
    summary: 'Push AI Monitoring measurement data (17.2HW-AC-002)',
    description:
      'Insert AI monitoring device measurement data in batch. Each measurement requires either siteId or cicSiteId. The system will automatically resolve and store only cicSiteId. Request body is an array of measurement objects.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Measurement data successfully inserted',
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
    type: [PushAiMonitoringMeasurementDto],
    examples: {
      Sample01: {
        value: [
          {
            siteId: '1693279120646',
            cicSiteId: 438493849,
            deviceSn: 'AI-SN-8655078237',
            pushTime: '2025-01-06T14:40:16+08:00',
            measurement: {
              type: 'onlineStatus',
              dataType: 'String',
              value: 'yes',
              unit: '',
            },
            metadata: {
              zoneId: 'zone001',
              coordinateSystem: 'WGS-84',
            },
          },
        ],
      },
    },
  })
  async pushMeasurements(
    @Body(new ParseArrayPipe({ items: PushAiMonitoringMeasurementDto }))
    measurements: PushAiMonitoringMeasurementDto[],
    @AuthUser() authUser: IOAuthUser,
  ) {
    // validate all data must be in the authorized user's site
    await this.sitesService.isAllDataInsertForUsersSites(
      measurements.map((dto) => {
        return { siteId: dto.siteId, cicSiteId: dto.cicSiteId };
      }),
      [authUser.siteId],
    );

    await this.aiMonitoringMeasurementsService.createBatch(measurements);
    return {
      code: 10000,
      msg: 'success',
    };
  }
}
