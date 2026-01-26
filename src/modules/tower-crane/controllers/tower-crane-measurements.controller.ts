import { Controller, Post, Body, HttpStatus, ParseArrayPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiBody, ApiExcludeController } from '@nestjs/swagger';
import { TowerCraneMeasurementsService } from '../services/tower-crane-measurements.service';
import { PushTowerCraneMeasurementDto } from '../dto/push.tower-crane-measurement.param.dto';
import { RequirePermissions } from 'src/common/decorators/permissions.decorator';
import { PERMISSIONS } from 'src/common/constants/permissions.constant';

/**
 * Controller for managing Tower Crane device measurements
 * 15.2HW-TC-002 Push measurements data
 */
@ApiExcludeController()
@ApiTags('Tower Crane')
@Controller('measurementTypes/Tower_Crane/measurements')
// @UseGuards(OAuth2Guard, PermissionsGuard)
@ApiBearerAuth()
export class TowerCraneMeasurementsController {
  constructor(private readonly towerCraneMeasurementsService: TowerCraneMeasurementsService) {}

  /**
   * Push Tower Crane measurement data (batch operation)
   * 15.2HW-TC-002 Push measurements data
   */
  @Post()
  @RequirePermissions(PERMISSIONS.TOWER_CRANE_MEASUREMENT.CREATE)
  @ApiOperation({
    summary: 'Push Tower Crane measurement data (15.2HW-TC-002)',
    description:
      'Insert tower crane device measurement data in batch. Each measurement requires either siteId or cicSiteId. The system will automatically resolve and store only cicSiteId. Request body is an array of measurement objects.',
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
    type: [PushTowerCraneMeasurementDto],
    examples: {
      Sample01: {
        value: [
          {
            siteId: '1693279120646',
            cicSiteId: 438493849,
            deviceSn: 'SN-8655078237',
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
    @Body(new ParseArrayPipe({ items: PushTowerCraneMeasurementDto }))
    measurements: PushTowerCraneMeasurementDto[],
  ) {
    await this.towerCraneMeasurementsService.createBatch(measurements);
    return {
      code: 10000,
      msg: 'success',
    };
  }
}
