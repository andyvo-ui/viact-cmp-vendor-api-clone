import { Controller, Post, Body, HttpStatus, ParseArrayPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiBody, ApiExcludeController } from '@nestjs/swagger';
import { ScaffoldCouplerMeasurementsService } from '../services/scaffold-coupler-measurements.service';
import { PushScaffoldCouplerMeasurementDto } from '../dto/push.scaffold-coupler-measurement.param.dto';

/**
 * Controller for managing Scaffold Coupler device measurements
 * 23.2HW-SCF-002 Push measurements data
 */
@ApiExcludeController()
@ApiTags('Scaffold Coupler Monitoring')
@Controller('measurementTypes/Scaffold_Coupler/measurements')
@ApiBearerAuth()
export class ScaffoldCouplerMeasurementsController {
  constructor(
    private readonly scaffoldCouplerMeasurementsService: ScaffoldCouplerMeasurementsService,
  ) {}

  /**
   * Push Scaffold Coupler measurement data (batch operation)
   * 23.2HW-SCF-002 Push measurements data
   */
  @Post()
  @ApiOperation({
    summary: 'Push Scaffold Coupler measurement data (23.2HW-SCF-002)',
    description:
      'Insert Scaffold Coupler device measurement data in batch. Each measurement requires either siteId or cicSiteId. The system will automatically resolve and store cicSiteId. Request body is an array of measurement objects.',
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
    type: [PushScaffoldCouplerMeasurementDto],
    examples: {
      Sample01: {
        value: [
          {
            siteId: 'XPC-CMP',
            cicSiteId: 1000000001,
            deviceSn: 'C-N-5-02',
            pushTime: '2025-01-06T14:40:16+08:00',
            measurement: {
              type: 'onlineStatus',
              dataType: 'String',
              value: 'yes',
              unit: '',
            },
          },
        ],
      },
    },
  })
  async pushMeasurements(
    @Body(new ParseArrayPipe({ items: PushScaffoldCouplerMeasurementDto }))
    measurements: PushScaffoldCouplerMeasurementDto[],
  ) {
    await this.scaffoldCouplerMeasurementsService.createBatch(measurements);
    return {
      code: 10000,
      msg: 'success',
    };
  }
}


