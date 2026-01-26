import { Controller, Get, Query, HttpStatus, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiSecurity, ApiExcludeController } from '@nestjs/swagger';
import { ConfinedSpaceMeasurementsService } from '../services/confined-space-measurements.service';
import { QueryConfinedSpaceMeasurementDto } from '../dto/query.confined-space-measurement.param.dto';
import { ConfinedSpaceMeasurementsListResponseDto } from '../dto/confined-space-measurement.response.dto';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';

/**
 * CMP Controller for Confined Space measurements
 * Used by CMP users to view measurements on charts
 * Data access is restricted to user's site (siteId or cicSiteId)
 */
@ApiExcludeController()
@ApiTags('Confined Space (CMP)')
@Controller('cmp/confined-space/measurements')
@UseGuards(UmsAuthGuard)
@ApiSecurity('ums-auth')
export class ConfinedSpaceMeasurementsCmpController {
  constructor(
    private readonly confinedSpaceMeasurementsService: ConfinedSpaceMeasurementsService,
  ) {}

  /**
   * Get list of Confined Space measurements by date range
   * Only returns measurements for the user's site
   * Returns all individual measurements (no grouping or aggregation)
   */
  @Get()
  @ApiOperation({
    summary: 'Get Confined Space measurements by date range',
    description:
      "Retrieve all Confined Space measurements within a date range. Only returns measurements for the authenticated user's site (based on user.siteId or user.cicSiteId). Results are filtered by observedAt field and timestamps are converted to the specified timezone. Supports optional filtering by deviceSn and measurementType.",
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved measurements list',
    type: ConfinedSpaceMeasurementsListResponseDto,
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
    @Query() query: QueryConfinedSpaceMeasurementDto,
    @AuthUser() user: AuthUserType,
  ) {
    const userSiteId = user.siteId;
    const userCicSiteId = user.cicSiteId;

    const measurements = await this.confinedSpaceMeasurementsService.findAllCmp(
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
