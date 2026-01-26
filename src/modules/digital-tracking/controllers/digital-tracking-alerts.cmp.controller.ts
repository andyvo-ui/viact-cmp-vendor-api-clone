import { Controller, Get, Query, HttpStatus, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiSecurity,
  ApiExcludeController,
} from '@nestjs/swagger';
import { DigitalTrackingAlertsService } from '../services/digital-tracking-alerts.service';
import { QueryDigitalTrackingAlertDto } from '../dto/query.digital-tracking-alert.param.dto';
import { DigitalTrackingAlertsListResponseDto } from '../dto/digital-tracking-alert.response.dto';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';

/**
 * CMP Controller for Digital Tracking alerts
 * Used by CMP users to view alerts on dashboard
 * Data access is restricted to user's site (siteId or cicSiteId)
 */
@ApiExcludeController()
@ApiTags('Digital Tracking (CMP)')
@Controller('cmp/digital-tracking/alerts')
@UseGuards(UmsAuthGuard)
@ApiSecurity('ums-auth')
export class DigitalTrackingAlertsCmpController {
  constructor(private readonly digitalTrackingAlertsService: DigitalTrackingAlertsService) {}

  /**
   * Get list of Digital Tracking alerts with pagination and filtering
   * Only returns alerts for the user's site
   */
  @Get()
  @ApiOperation({
    summary: 'Get list of Digital Tracking alerts',
    description:
      'Retrieve a paginated list of Digital Tracking alerts. Only returns alerts for the authenticated user\'s site (based on user.siteId or user.cicSiteId). Supports filtering by keyword search, deviceSn, alertType, and date range (from/to).',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved alerts list',
    type: DigitalTrackingAlertsListResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid request parameters',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - Invalid or missing token',
  })
  async getAlerts(
    @Query() query: QueryDigitalTrackingAlertDto,
    @AuthUser() user: AuthUserType,
  ) {
    const userSiteId = user.siteId;
    const userCicSiteId = user.cicSiteId;

    const result = await this.digitalTrackingAlertsService.findAllCmp(
      query,
      userSiteId,
      userCicSiteId,
    );

    return {
      code: 10000,
      msg: 'success',
      data: result,
    };
  }
}

