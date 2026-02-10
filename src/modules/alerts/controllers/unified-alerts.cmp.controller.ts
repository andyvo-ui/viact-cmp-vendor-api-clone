import {
  Controller,
  Get,
  Patch,
  Param,
  Body,
  Query,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiSecurity,
} from '@nestjs/swagger';
import { AlertsService } from '../services/alerts.service';
import { UnifiedAlertsService } from '../services/unified-alerts.service';
import { QueryUnifiedAlertDto } from '../dto/query.unified-alert.param.dto';
import { UnifiedAlertsListResponseDto } from '../dto/unified-alerts-list.response.dto';
import { AlertTypesResponseDto } from '../dto/alert-types.response.dto';
import { UpdateAlertDto } from 'src/common/dto/update-alert.dto';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';

/**
 * CMP Controller for Unified alerts (category4S: "others")
 * Used by CMP users to view alerts on dashboard
 * Data access is restricted to user's site (siteId or cicSiteId)
 */
@ApiTags('Unified Alerts (CMP)')
@Controller('cmp/unified/alerts')
@UseGuards(UmsAuthGuard)
@ApiSecurity('ums-auth')
export class UnifiedAlertsCmpController {
  constructor(
    private readonly alertsService: AlertsService,
    private readonly unifiedAlertsService: UnifiedAlertsService,
  ) {}

  /**
   * Get all alert types available for filtering (scoped to user's site)
   */
  @Get('alert-types')
  @ApiOperation({
    summary: 'Get alert types for filter',
    description:
      'Returns distinct alert types that exist in unified alerts for the authenticated user\'s site. Use for populating alert type filter options on the UI.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved alert types',
    type: AlertTypesResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'User must have siteId or cicSiteId',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - Invalid or missing token',
  })
  async getAlertTypes(@AuthUser() user: AuthUserType) {
    const alertTypes = await this.alertsService.findDistinctAlertTypes(
      user.siteId,
      user.cicSiteId,
    );
    return {
      code: 10000,
      msg: 'success',
      data: alertTypes,
    };
  }

  /**
   * Get list of Unified alerts with pagination and filtering
   * Only returns alerts for the user's site
   */
  @Get()
  @ApiOperation({
    summary: 'Get list of Unified alerts',
    description:
      'Retrieve a paginated list of Unified alerts (category4S: "others"). Only returns alerts for the authenticated user\'s site (based on user.siteId or user.cicSiteId). ' +
      'Supports filtering by device serial number (deviceSn), alert ID (alertId), alert type (alertType), alert level (alertLevel), alert status (alertStatus), ' +
      'date range (from/to filters on alertTime field), and keyword search (keyword - searches across alertId, deviceSn, alertType, and alertMessage in all languages). ' +
      'Supports custom sorting (sortBy: deviceSn, alertId, alertLevel, alertStatus, or alertTime; sortOrder: ASC or DESC, default DESC). ' +
      'Results are paginated with configurable page size.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved alerts list',
    type: UnifiedAlertsListResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid request parameters or user must have siteId or cicSiteId',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - Invalid or missing token',
  })
  async getAlerts(@Query() query: QueryUnifiedAlertDto, @AuthUser() user: AuthUserType) {
    const userSiteId = user.siteId;
    const userCicSiteId = user.cicSiteId;

    const result = await this.alertsService.findAll(query, userSiteId, userCicSiteId);

    return {
      code: 10000,
      msg: 'success',
      data: result,
    };
  }

  /**
   * Update alert by alertId via SP vendor
   * Finds the alert across all alert models and calls SP vendor to update
   */
  @Patch(':alertId')
  @ApiOperation({
    summary: 'Update alert by alertId',
    description:
      'Update an alert by its alertId. The alert is found across all alert models (smart-monitoring, ai-monitoring, mobile-plant, etc.). ' +
      'The update request is forwarded to the SP vendor API. Only alerts belonging to the authenticated user\'s site can be updated.',
  })
  @ApiParam({
    name: 'alertId',
    description: 'Alert ID to update',
    type: String,
    example: '30284930284',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully updated alert',
    schema: {
      type: 'object',
      properties: {
        code: { type: 'number', example: 10000 },
        msg: { type: 'string', example: 'success' },
        data: { type: 'null', example: null },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Alert not found or does not belong to user\'s site',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid request parameters, vendor config not found, or SP vendor API error',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - Invalid or missing token',
  })
  async updateAlert(
    @Param('alertId') alertId: string,
    @Body() updateDto: UpdateAlertDto,
    @AuthUser() user: AuthUserType,
  ) {
    const userSiteId = user.siteId;
    const userCicSiteId = user.cicSiteId;

    await this.unifiedAlertsService.updateAlertViaSpVendor(
      alertId,
      updateDto,
      userSiteId,
      userCicSiteId,
    );

    return {
      code: 10000,
      msg: 'success',
      data: null,
    };
  }
}
