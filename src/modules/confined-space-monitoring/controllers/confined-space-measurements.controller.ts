import { Controller, Post, Body, HttpStatus, ParseArrayPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiBody, ApiExcludeController } from '@nestjs/swagger';
import { ConfinedSpaceMeasurementsService } from '../services/confined-space-measurements.service';
import { PushMeasurementDto } from '../dto/push.measurement.param.dto';

/**
 * Controller for managing Confined Space device measurements
 * 18.2HW-GD-002 Push measurements data
 */
@ApiExcludeController()
@ApiTags('Confined Space Monitoring')
@Controller('measurementTypes/Confined_Space/measurements')
@ApiBearerAuth()
export class ConfinedSpaceMeasurementsController {
  constructor(
    private readonly confinedSpaceMeasurementsService: ConfinedSpaceMeasurementsService,
  ) {}

  /**
   * Push Confined Space measurement data (batch operation)
   * 18.2HW-GD-002 Push measurements data
   */
  @Post()
  @ApiOperation({
    summary: 'Push Confined Space measurement data (18.2HW-GD-002)',
    description:
      'Insert Confined Space device measurement data in batch. Transmits real-time environmental data from gas sensors including oxygen levels, toxic gas concentrations, and explosive risks. Each measurement requires either siteId or cicSiteId. The system will automatically resolve and store cicSiteId. Request body is an array of measurement objects.',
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
    type: [PushMeasurementDto],
    examples: {
      Sample01: {
        value: [
          {
            siteId: 'XPC-CMP',
            cicSiteId: 1000000001,
            deviceSn: 'SN-8655078237',
            pushTime: '2025-01-06T14:40:16+08:00',
            measurement: {
              type: 'onlineStatus',
              dataType: 'String',
              value: 'yes',
              unit: '',
            },
          },
          {
            siteId: 'XPC-CMP',
            cicSiteId: 1000000001,
            deviceSn: 'SN-8655078237',
            pushTime: '2025-01-06T14:40:16+08:00',
            measurement: {
              type: 'temperature',
              dataType: 'Number',
              value: '25.5',
              unit: '°C',
            },
          },
        ],
      },
    },
  })
  async pushMeasurements(
    @Body(new ParseArrayPipe({ items: PushMeasurementDto }))
    measurements: PushMeasurementDto[],
  ) {
    await this.confinedSpaceMeasurementsService.createBatch(measurements);
    return {
      code: 10000,
      msg: 'success',
    };
  }
}

