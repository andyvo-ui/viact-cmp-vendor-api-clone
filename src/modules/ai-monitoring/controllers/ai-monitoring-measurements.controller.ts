import { Controller, Post, Body, HttpStatus, ParseArrayPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiBody } from '@nestjs/swagger';
import { AiMonitoringMeasurementsService } from '../services/ai-monitoring-measurements.service';
import { PushAiMonitoringMeasurementDto } from '../dto/push.ai-monitoring-measurement.param.dto';
import { RequirePermissions } from 'src/common/decorators/permissions.decorator';
import { PERMISSIONS } from 'src/common/constants/permissions.constant';

/**
 * Controller for managing AI Monitoring device measurements
 * 17.2HW-AC-002 Push measurements data
 */
@ApiTags('AI Monitoring')
@Controller('measurementTypes/AI_Monitoring/measurements')
// @UseGuards(OAuth2Guard, PermissionsGuard)
@ApiBearerAuth()
export class AiMonitoringMeasurementsController {
  constructor(private readonly aiMonitoringMeasurementsService: AiMonitoringMeasurementsService) {}

  /**
   * Push AI Monitoring measurement data (batch operation)
   * 17.2HW-AC-002 Push measurements data
   */
  @Post()
  @RequirePermissions(PERMISSIONS.AI_MONITORING_MEASUREMENT.CREATE)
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
  ) {
    await this.aiMonitoringMeasurementsService.createBatch(measurements);
    return {
      code: 10000,
      msg: 'success',
    };
  }
}



