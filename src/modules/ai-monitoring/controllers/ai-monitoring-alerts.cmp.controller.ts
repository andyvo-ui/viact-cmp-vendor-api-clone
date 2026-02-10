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
  ApiQuery,
  ApiSecurity,
} from '@nestjs/swagger';
import { AiMonitoringAlertsService } from '../services/ai-monitoring-alerts.service';
import { QueryAiAlertDto } from '../dto/query.ai-alert.param.dto';
import { QueryAiMonitoringChartsFromToDto } from '../dto/query.ai-monitoring-charts.param.dto';
import { QueryAiMonitoringOverviewChartDto } from '../dto/query.ai-monitoring-charts.param.dto';
import { AiMonitoringAlertsListResponseDto } from '../dto/ai-monitoring-alert.response.dto';
import {
  AlertsByAlertTypesResponseDto,
  AlertsOverviewChartResponseDto,
  AlertsByDevicesResponseDto,
} from '../dto/ai-monitoring-charts.response.dto';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';

/**
 * CMP Controller for AI Monitoring alerts
 * Used by CMP users to view alerts on dashboard
 * Data access is restricted to user's site (siteId or cicSiteId)
 */
@ApiTags('AI Monitoring (CMP)')
@Controller('cmp/ai-monitoring/alerts')
@UseGuards(UmsAuthGuard)
@ApiSecurity('ums-auth')
export class AiMonitoringAlertsCmpController {
  constructor(private readonly aiMonitoringAlertsService: AiMonitoringAlertsService) {}

  /**
   * Get list of AI Monitoring alerts with pagination and filtering
   * Only returns alerts for the user's site
   */
  @Get()
  @ApiOperation({
    summary: 'Get list of AI Monitoring alerts',
    description:
      'Retrieve a paginated list of AI Monitoring alerts. Only returns alerts for the authenticated user\'s site (based on user.siteId or user.cicSiteId). Supports filtering by device, alert type, level, status, and date range.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved alerts list',
    type: AiMonitoringAlertsListResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid request parameters',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - Invalid or missing token',
  })
  async getAlerts(@Query() query: QueryAiAlertDto, @AuthUser() user: AuthUserType) {
    const userSiteId = user.siteId;
    const userCicSiteId = user.cicSiteId;

    const result = await this.aiMonitoringAlertsService.findAll(query, userSiteId, userCicSiteId);

    return {
      code: 10000,
      msg: 'success',
      data: result,
    };
  }

  /**
   * Get alert counts by alert type (chart). Filter by push time (from/to).
   */
  @Get('charts/by-alert-types')
  @ApiOperation({
    summary: 'Alerts count by alert types',
    description:
      'Returns counts per alert type in the shape { [alertType]: number }. Filter by push time using from/to (ISO 8601).',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved counts by alert type',
    type: AlertsByAlertTypesResponseDto,
  })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid or missing from/to' })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized' })
  async getChartsByAlertTypes(
    @Query() query: QueryAiMonitoringChartsFromToDto,
    @AuthUser() user: AuthUserType,
  ) {
    const data = await this.aiMonitoringAlertsService.getAlertsCountByAlertTypes(
      query.from,
      query.to,
      user.siteId,
      user.cicSiteId,
    );
    return { code: 10000, msg: 'success', data };
  }

  /**
   * Get overview chart: time-series buckets with counts per alert type. Optional groupBy and timezone.
   */
  @Get('charts/overview')
  @ApiOperation({
    summary: 'Overview chart',
    description:
      'Returns array of buckets with date (in user timezone) and counts per alert type. Filter by push time (from/to). Use groupBy (day/week/month) and timezone (IANA).',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved overview chart data',
    type: AlertsOverviewChartResponseDto,
  })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid query' })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized' })
  async getChartsOverview(
    @Query() query: QueryAiMonitoringOverviewChartDto,
    @AuthUser() user: AuthUserType,
  ) {
    const data = await this.aiMonitoringAlertsService.getAlertsOverviewChart(
      query,
      user.siteId,
      user.cicSiteId,
    );
    return { code: 10000, msg: 'success', data };
  }

  /**
   * Get alert counts grouped by device (deviceSn, name, count). Filter by push time (from/to).
   */
  @Get('charts/by-devices')
  @ApiOperation({
    summary: 'Alerts count by devices',
    description:
      'Returns list of { id (deviceSn), name, count } for alerts in the push time range (from/to).',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved counts by device',
    type: AlertsByDevicesResponseDto,
  })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid or missing from/to' })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Unauthorized' })
  async getChartsByDevices(
    @Query() query: QueryAiMonitoringChartsFromToDto,
    @AuthUser() user: AuthUserType,
  ) {
    const data = await this.aiMonitoringAlertsService.getAlertsCountByDevices(
      query.from,
      query.to,
      user.siteId,
      user.cicSiteId,
    );
    return { code: 10000, msg: 'success', data };
  }

  /**
   * Get a single AI Monitoring alert by ID
   * Only returns alert if it belongs to the user's site
   */
  @Get(':id')
  @ApiOperation({
    summary: 'Get AI Monitoring alert by ID',
    description:
      'Retrieve a single AI Monitoring alert by its ID. Only returns the alert if it belongs to the authenticated user\'s site.',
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

    const alert = await this.aiMonitoringAlertsService.findOne(id, userSiteId, userCicSiteId);

    return {
      code: 10000,
      msg: 'success',
      data: alert,
    };
  }
}

