import {
  Controller,
  Get,
  Query,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiSecurity,
  ApiExcludeController,
} from '@nestjs/swagger';
import { LockKeyMeasurementsService } from '../services/lock-key-measurements.service';
import { QueryLockKeyMeasurementDto } from '../dto/query.lock-key-measurement.param.dto';
import { LockKeyMeasurementsListResponseDto } from '../dto/lock-key-measurement.response.dto';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';

/**
 * CMP Controller for Lock & Key measurements
 * Used by CMP users to view measurements on charts
 * Data access is restricted to user's site (siteId or cicSiteId)
 */
@ApiExcludeController()
@ApiTags('Lock & Key System (CMP)')
@Controller('cmp/lock-key-system/measurements')
@UseGuards(UmsAuthGuard)
@ApiSecurity('ums-auth')
export class LockKeyMeasurementsCmpController {
  constructor(
    private readonly lockKeyMeasurementsService: LockKeyMeasurementsService,
  ) {}

  /**
   * Get list of Lock & Key measurements by date range
   * Only returns measurements for the user's site
   * Returns all individual measurements (no grouping or aggregation)
   */
  @Get()
  @ApiOperation({
    summary: 'Get Lock & Key measurements by date range',
    description:
      "Retrieve all Lock & Key measurements within a date range. Only returns measurements for the authenticated user's site (based on user.siteId or user.cicSiteId). Results are filtered by observedAt field. Supports optional filtering by deviceSn and measurementType.",
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved measurements list',
    type: LockKeyMeasurementsListResponseDto,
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
    @Query() query: QueryLockKeyMeasurementDto,
    @AuthUser() user: AuthUserType,
  ) {
    const userSiteId = user.siteId;
    const userCicSiteId = user.cicSiteId;

    const measurements = await this.lockKeyMeasurementsService.findAllCmp(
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
