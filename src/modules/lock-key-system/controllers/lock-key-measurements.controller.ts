import { Controller, Post, Body, HttpStatus, ParseArrayPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiBody, ApiExcludeController } from '@nestjs/swagger';
import { LockKeyMeasurementsService } from '../services/lock-key-measurements.service';
import { PushMeasurementDto } from '../dto/push.measurement.param.dto';

/**
 * Controller for managing Lock & Key device measurements
 * 19.2HW-ELK-002 Push measurements data
 */
@ApiExcludeController()
@ApiTags('Lock & Key System')
@Controller('measurementTypes/Lock_and_Key/measurements')
@ApiBearerAuth()
export class LockKeyMeasurementsController {
  constructor(
    private readonly lockKeyMeasurementsService: LockKeyMeasurementsService,
  ) {}

  /**
   * Push Lock & Key measurement data (batch operation)
   * 19.2HW-ELK-002 Push measurements data
   */
  @Post()
  @ApiOperation({
    summary: 'Push Lock & Key measurement data (19.2HW-ELK-002)',
    description:
      'Insert Lock & Key device measurement data in batch. Receives real-time open/close events from electronic lock systems in hazardous areas. Captures detailed access logs including operator names, device locations, and precise timestamps. Each measurement requires either siteId or cicSiteId. The system will automatically resolve and store cicSiteId. Request body is an array of measurement objects.',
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
              type: 'event',
              dataType: 'String',
              value: 'open',
              unit: '',
            },
            metadata: {
              operatorName: 'jack',
            },
          },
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
            metadata: {
              operatorName: 'jack',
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
    await this.lockKeyMeasurementsService.createBatch(measurements);
    return {
      code: 10000,
      msg: 'success',
    };
  }
}

