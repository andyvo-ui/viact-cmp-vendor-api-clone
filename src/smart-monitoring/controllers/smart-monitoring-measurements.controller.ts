import {
  Controller,
  Post,
  Body,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { SmartMonitoringMeasurementsService } from '../services/smart-monitoring-measurements.service';
import { OAuth2Guard } from '../../auth/guards/oauth2.guard';
import { PermissionsGuard } from '../../auth/guards/permissions.guard';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { PERMISSIONS } from '../../common/constants/permissions.constant';
import { PushMeasurementsBatchDto } from '../dto/push-measurements-batch.dto';

/**
 * Controller for managing Smart Monitoring Device Measurement data
 * CIC 14.2HW-SW-002 Push measurements data
 */
@ApiTags('Smart Monitoring Device Measurements')
@Controller('measurementTypes/Smart_Monitoring_Device/measurements')
@UseGuards(OAuth2Guard, PermissionsGuard)
@ApiBearerAuth()
export class SmartMonitoringMeasurementsController {
  constructor(
    private readonly smartMonitoringMeasurementsService: SmartMonitoringMeasurementsService,
  ) { }

  /**
   * Push measurement data (batch operation)
   * CIC 14.2HW-SW-002 Push measurements data
   */
  @Post()
  @RequirePermissions(PERMISSIONS.SMART_MONITORING_DEVICE_MEASUREMENT.CREATE)
  @ApiOperation({
    summary: 'Push measurement data (CIC 14.2HW-SW-002)',
    description: 'Insert smart monitoring device measurement data in batch. Each measurement requires either siteId or cicSiteId. Request body is an array of measurement objects.',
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
  async pushMeasurements(@Body() measurements: PushMeasurementsBatchDto) {
    1
    await this.smartMonitoringMeasurementsService.createBatch(measurements);
    return {
      code: 10000,
      msg: 'success',
    };
  }
}

