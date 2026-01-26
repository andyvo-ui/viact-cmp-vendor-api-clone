import {
  Controller,
  Get,
  Param,
  Query,
  HttpStatus,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiSecurity,
  ApiExcludeController,
} from '@nestjs/swagger';
import { SmartMonitoringAlertsService } from '../services/smart-monitoring-alerts.service';
import { QuerySmartMonitoringAlertDto } from '../dto/query.smart-monitoring-alert.param.dto';
import { SmartMonitoringAlertsListResponseDto } from '../dto/smart-monitoring-alert.response.dto';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';

/**
 * CMP Controller for Smart Monitoring alerts
 * Used by CMP users to view alerts on dashboard
 * Data access is restricted to user's site (siteId or cicSiteId)
 */
@ApiExcludeController()
@ApiTags('Smart Monitoring (CMP)')
@Controller('cmp/smart-monitoring/alerts')
@UseGuards(UmsAuthGuard)
@ApiSecurity('ums-auth')
export class SmartMonitoringAlertsCmpController {
  constructor(private readonly smartMonitoringAlertsService: SmartMonitoringAlertsService) {}

  /**
   * Get list of Smart Monitoring alerts with pagination and filtering
   * Only returns alerts for the user's site
   */
  @Get()
  @ApiOperation({
    summary: 'Get list of Smart Monitoring alerts',
    description:
      'Retrieve a paginated list of Smart Monitoring alerts. Only returns alerts for the authenticated user\'s site (based on user.siteId or user.cicSiteId). Supports filtering by keyword search, deviceSn, alertType, and date range.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved alerts list',
    type: SmartMonitoringAlertsListResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid request parameters',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - Invalid or missing token',
  })
  async getAlerts(@Query() query: QuerySmartMonitoringAlertDto, @AuthUser() user: AuthUserType) {
    const userSiteId = user.siteId;
    const userCicSiteId = user.cicSiteId;

    const result = await this.smartMonitoringAlertsService.findAllCmp(query, userSiteId, userCicSiteId);

    return {
      code: 10000,
      msg: 'success',
      data: result,
    };
  }

  /**
   * Get a single Smart Monitoring alert by ID
   * Only returns alert if it belongs to the user's site
   */
  @Get(':id')
  @ApiOperation({
    summary: 'Get Smart Monitoring alert by ID',
    description:
      'Retrieve a single Smart Monitoring alert by its ID. Only returns the alert if it belongs to the authenticated user\'s site.',
  })
  @ApiParam({
    name: 'id',
    description: 'Alert ID',
    type: Number,
    example: 1,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved alert',
    schema: {
      type: 'object',
      properties: {
        code: { type: 'number', example: 10000 },
        msg: { type: 'string', example: 'success' },
        data: { type: 'object' },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Alert not found or does not belong to user\'s site',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - Invalid or missing token',
  })
  async getAlertById(
    @Param('id', ParseIntPipe) id: number,
    @AuthUser() user: AuthUserType,
  ) {
    const userSiteId = user.siteId;
    const userCicSiteId = user.cicSiteId;

    const alert = await this.smartMonitoringAlertsService.findOneCmp(id, userSiteId, userCicSiteId);

    return {
      code: 10000,
      msg: 'success',
      data: alert,
    };
  }
}
