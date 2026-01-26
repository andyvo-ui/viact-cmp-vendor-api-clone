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
import { EPermitAlertsService } from '../services/e-permit-alerts.service';
import { QueryEPermitAlertDto } from '../dto/query.e-permit-alert.param.dto';
import {
  EPermitAlertsListResponseDto,
  EPermitAlertTypesResponseDto,
} from '../dto/e-permit-alert.response.dto';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';

/**
 * CMP Controller for E-Permit alerts
 * Used by CMP users to view alerts on dashboard
 * Data access is restricted to user's site (siteId or cicSiteId)
 */
@ApiExcludeController()
@ApiTags('E-Permit (CMP)')
@Controller('cmp/e-permits/alerts')
@UseGuards(UmsAuthGuard)
@ApiSecurity('ums-auth')
export class EPermitAlertsCmpController {
  constructor(private readonly ePermitAlertsService: EPermitAlertsService) {}

  /**
   * Get list of E-Permit alerts with pagination and filtering
   * Only returns alerts for the user's site
   */
  @Get()
  @ApiOperation({
    summary: 'Get list of E-Permit alerts',
    description:
      'Retrieve a paginated list of E-Permit alerts. Only returns alerts for the authenticated user\'s site (based on user.siteId or user.cicSiteId). ' +
      'Supports filtering by alert type(s) (alertType - comma-separated values: 1-Permit Expired, 2-Permit Expiring Soon, 3-Permit Not Approved, 4-Permit Cancelled, 5-Safety Violation, 6-Invalid Permit Access, 7-Others), ' +
      'and keyword search (keyword - searches across alertId, epermitId, alertType, and alertMessage JSON field in all languages). ' +
      'Results are paginated with configurable page size and ordered by alertTime descending.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved alerts list',
    type: EPermitAlertsListResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid request parameters or user must have siteId or cicSiteId',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - Invalid or missing token',
  })
  async getAlerts(@Query() query: QueryEPermitAlertDto, @AuthUser() user: AuthUserType) {
    const userSiteId = user.siteId;
    const userCicSiteId = user.cicSiteId;

    const result = await this.ePermitAlertsService.findAllCmp(query, userSiteId, userCicSiteId);

    return {
      code: 10000,
      msg: 'success',
      data: result,
    };
  }

  /**
   * Get all distinct alert types from E-Permit alerts
   * Only returns alert types for alerts in the user's site
   */
  @Get('alert-types')
  @ApiOperation({
    summary: 'Get all E-Permit alert types',
    description:
      'Retrieve a list of all unique alert types that exist in E-Permit alerts for the authenticated user\'s site (based on user.siteId or user.cicSiteId). ' +
      'Returns a sorted list of distinct alertType values. Useful for populating dropdowns or filter options in the UI.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved alert types list',
    type: EPermitAlertTypesResponseDto,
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

    const alertTypes = await this.ePermitAlertsService.findAllAlertTypes(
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
