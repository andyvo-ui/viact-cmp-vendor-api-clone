import { Controller, Get, Query, HttpStatus, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiSecurity, ApiExcludeController } from '@nestjs/swagger';
import { SmartMonitoringMeasurementsService } from '../services/smart-monitoring-measurements.service';
import { QuerySmartMonitoringMeasurementDto } from '../dto/query.smart-monitoring-measurement.param.dto';
import { SmartMonitoringMeasurementsListResponseDto } from '../dto/smart-monitoring-measurement.response.dto';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';

/**
 * CMP Controller for Smart Monitoring measurements
 * Used by CMP users to view measurements on charts
 * Data access is restricted to user's site (siteId or cicSiteId)
 */
@ApiExcludeController()
@ApiTags('Smart Monitoring (CMP)')
@Controller('cmp/smart-monitoring/measurements')
@UseGuards(UmsAuthGuard)
@ApiSecurity('ums-auth')
export class SmartMonitoringMeasurementsCmpController {
  constructor(
    private readonly smartMonitoringMeasurementsService: SmartMonitoringMeasurementsService,
  ) {}

  /**
   * Get list of Smart Monitoring measurements by date range
   * Only returns measurements for the user's site
   * Returns all individual measurements (no grouping or aggregation)
   */
  @Get()
  @ApiOperation({
    summary: 'Get Smart Monitoring measurements by date range',
    description:
      "Retrieve all Smart Monitoring measurements within a date range. Only returns measurements for the authenticated user's site (based on user.siteId or user.cicSiteId). Results are filtered by observedAt field and timestamps are converted to the specified timezone. Supports optional filtering by deviceSn.",
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved measurements list',
    type: SmartMonitoringMeasurementsListResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid request parameters or user missing siteId/cicSiteId',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - Invalid or missing token',
  })
  async getMeasurements(
    @Query() query: QuerySmartMonitoringMeasurementDto,
    @AuthUser() user: AuthUserType,
  ) {
    const userSiteId = user.siteId;
    const userCicSiteId = user.cicSiteId;

    const measurements = await this.smartMonitoringMeasurementsService.findAllCmp(
      query,
      userSiteId,
      userCicSiteId,
    );

    return {
      code: 10000,
      msg: 'success',
      data: measurements,
    };
  }
}
