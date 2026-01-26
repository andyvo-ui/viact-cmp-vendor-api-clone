import { Controller, Post, Body, HttpStatus, ParseArrayPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiBody, ApiExcludeController } from '@nestjs/swagger';
import { MobilePlantMeasurementsService } from '../services/mobile-plant-measurements.service';
import { PushMobilePlantMeasurementDto } from '../dto/push.mobile-plant-measurement.param.dto';
import { RequirePermissions } from 'src/common/decorators/permissions.decorator';
import { PERMISSIONS } from 'src/common/constants/permissions.constant';

/**
 * Controller for managing Mobile Plant device measurements
 */
@ApiExcludeController()
@ApiTags('Mobile Plant')
@Controller('measurementTypes/Mobile_Plant/measurements')
// @UseGuards(OAuth2Guard, PermissionsGuard)
@ApiBearerAuth()
export class MobilePlantMeasurementsController {
  constructor(private readonly mobilePlantMeasurementsService: MobilePlantMeasurementsService) {}

  @Post()
  @RequirePermissions(PERMISSIONS.MOBILE_PLANT_MEASUREMENT.CREATE)
  @ApiOperation({
    summary: 'Push Mobile Plant measurement data (16.2HW-MP-002)',
    description:
      'Insert mobile plant device measurement data in batch. Each measurement requires either siteId or cicSiteId. The system will automatically resolve and store only cicSiteId. Request body is an array of measurement objects.',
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
    type: [PushMobilePlantMeasurementDto],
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
    @Body(new ParseArrayPipe({ items: PushMobilePlantMeasurementDto }))
    measurements: PushMobilePlantMeasurementDto[],
  ) {
    await this.mobilePlantMeasurementsService.createBatch(measurements);
    return {
      code: 10000,
      msg: 'success',
    };
  }
}
