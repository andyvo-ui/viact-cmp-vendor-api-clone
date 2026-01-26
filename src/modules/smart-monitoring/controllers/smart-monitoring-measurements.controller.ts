import { Controller, Post, Body, HttpStatus, UseGuards, ParseArrayPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiBody, ApiExcludeController } from '@nestjs/swagger';
import { SmartMonitoringMeasurementsService } from '../services/smart-monitoring-measurements.service';
import { OAuth2Guard } from 'src/auth/guards/oauth2.guard';
import { PermissionGuard } from 'src/auth/guards/permission.guard';
import { RequirePermissions } from 'src/common/decorators/permissions.decorator';
import { PERMISSIONS } from 'src/common/constants/permissions.constant';
import { PushMeasurementsBatchDto } from '../dto/push.measurements-batch.param.dto';
import { PushMeasurementDto } from '../dto/push.measurement.param.dto';
/**
 * Controller for managing Smart Monitoring Device Measurement data
 * CIC 14.2HW-SW-002 Push measurements data
 */
@ApiExcludeController()
@ApiTags('Smart Monitoring')
@Controller('measurementTypes/Smart_Monitoring_Device/measurements')
@UseGuards(OAuth2Guard, PermissionGuard)
@ApiBearerAuth()
export class SmartMonitoringMeasurementsController {
  constructor(
    private readonly smartMonitoringMeasurementsService: SmartMonitoringMeasurementsService,
  ) {}

  /**
   * Push measurement data (batch operation)
   * CIC 14.2HW-SW-002 Push measurements data
   */
  @Post()
  @RequirePermissions(PERMISSIONS.SMART_MONITORING_DEVICE_MEASUREMENT.CREATE)
  @ApiOperation({
    summary: 'Push measurement data (CIC 14.2HW-SW-002)',
    description:
      'Insert smart monitoring device measurement data in batch. Each measurement requires either siteId or cicSiteId. Request body is an array of measurement objects.',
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
  @ApiBody({
    type: [PushMeasurementDto],
    examples: {
      Sample01: {
        summary: 'Sample 01',
        value: [
          {
            siteId: 'XPC-CMP',
            cicSiteId: 1000000001,
            deviceSn: 'DEV-SN-12345',
            pushTime: '2024-12-04T10:30:00Z',
            measurement: [
              {
                type: 'heartRate',
                dataType: 'number',
                value: '150',
                unit: 'bpm',
              },
            ],
          },
        ],
      },
    },
  })
  async pushMeasurements(
    @Body(new ParseArrayPipe({ items: PushMeasurementDto })) measurements: PushMeasurementDto[],
  ) {
    await this.smartMonitoringMeasurementsService.createBatch(measurements);
    return {
      code: 10000,
      msg: 'success',
    };
  }
}
