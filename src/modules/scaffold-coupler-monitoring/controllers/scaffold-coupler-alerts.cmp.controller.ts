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
import { ScaffoldCouplerAlertsService } from '../services/scaffold-coupler-alerts.service';
import { QueryScaffoldCouplerAlertDto } from '../dto/query.scaffold-coupler-alert.param.dto';
import { ScaffoldCouplerAlertsListResponseDto, ScaffoldCouplerAlertTypesResponseDto } from '../dto/scaffold-coupler-alert.response.dto';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';

/**
 * CMP Controller for Scaffold Coupler alerts
 * Used by CMP users to view alerts on dashboard
 * Data access is restricted to user's site (siteId or cicSiteId)
 */
@ApiExcludeController()
@ApiTags('Scaffold Coupler Monitoring (CMP)')
@Controller('cmp/scaffold-coupler-monitoring/alerts')
@UseGuards(UmsAuthGuard)
@ApiSecurity('ums-auth')
export class ScaffoldCouplerAlertsCmpController {
  constructor(private readonly scaffoldCouplerAlertsService: ScaffoldCouplerAlertsService) {}

  /**
   * Get list of Scaffold Coupler alerts with pagination and filtering
   * Only returns alerts for the user's site
   */
  @Get()
  @ApiOperation({
    summary: 'Get list of Scaffold Coupler alerts',
    description:
      'Retrieve a paginated list of Scaffold Coupler alerts. Only returns alerts for the authenticated user\'s site (based on user.siteId or user.cicSiteId). Supports filtering by keyword search, deviceSn, alertType, alertLevel, and date range (from/to).',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved alerts list',
    type: ScaffoldCouplerAlertsListResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid request parameters',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - Invalid or missing token',
  })
  async getAlerts(@Query() query: QueryScaffoldCouplerAlertDto, @AuthUser() user: AuthUserType) {
    const userSiteId = user.siteId;
    const userCicSiteId = user.cicSiteId;

    const result = await this.scaffoldCouplerAlertsService.findAllCmp(query, userSiteId, userCicSiteId);

    return {
      code: 10000,
      msg: 'success',
      data: result,
    };
  }

  /**
   * Get all distinct alert types from Scaffold Coupler alerts
   * Only returns alert types for alerts in the user's site
   */
  @Get('alert-types')
  @ApiOperation({
    summary: 'Get all Scaffold Coupler alert types',
    description:
      'Retrieve a list of all unique alert types that exist in Scaffold Coupler alerts for the authenticated user\'s site (based on user.siteId or user.cicSiteId). ' +
      'Returns a sorted list of distinct alertType values. Useful for populating dropdowns or filter options in the UI.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved alert types list',
    type: ScaffoldCouplerAlertTypesResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid request parameters or user must have siteId or cicSiteId',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - Invalid or missing token',
  })
  async getAlertTypes(@AuthUser() user: AuthUserType) {
    const userSiteId = user.siteId;
    const userCicSiteId = user.cicSiteId;

    const alertTypes = await this.scaffoldCouplerAlertsService.findAllAlertTypes(
      userSiteId,
      userCicSiteId,
    );

    return {
      code: 10000,
      msg: 'success',
      data: alertTypes,
    };
  }
}
