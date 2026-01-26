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
  ApiParam,
  ApiSecurity,
  ApiExcludeController,
} from '@nestjs/swagger';
import { TowerCraneAlertsService } from '../services/tower-crane-alerts.service';
import { QueryTowerCraneAlertDto } from '../dto/query.tower-crane-alert.param.dto';
import { TowerCraneAlertsListResponseDto } from '../dto/tower-crane-alert.response.dto';
import { TowerCraneAlertTypesResponseDto } from '../dto/tower-crane-alert-types.response.dto';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';

/**
 * CMP Controller for Tower Crane alerts
 * Used by CMP users to view alerts on dashboard
 * Data access is restricted to user's site (siteId or cicSiteId)
 */
@ApiExcludeController()
@ApiTags('Tower Crane (CMP)')
@Controller('cmp/tower-crane/alerts')
@UseGuards(UmsAuthGuard)
@ApiSecurity('ums-auth')
export class TowerCraneAlertsCmpController {
  constructor(private readonly towerCraneAlertsService: TowerCraneAlertsService) {}

  /**
   * Get list of Tower Crane alerts with pagination and filtering
   * Only returns alerts for the user's site
   */
  @Get()
  @ApiOperation({
    summary: 'Get list of Tower Crane alerts',
    description:
      'Retrieve a paginated list of Tower Crane alerts. Only returns alerts for the authenticated user\'s site (based on user.siteId or user.cicSiteId). ' +
      'Supports filtering by device serial number(s) (deviceSn - comma-separated values), alert ID (alertId), alert type(s) (alertType - comma-separated values), ' +
      'alert level (alertLevel: 0-Notification, 1-Major, 2-Critical), alert status(es) (alertStatus - comma-separated values: 0-Unprocessed, 1-Processing, 2-Processed), ' +
      'date range (startDate/endDate filters on alertTime field), and keyword search (keyword - searches across alertId, deviceSn, alertType, and alertMessage JSON field in all languages). ' +
      'Results are paginated with configurable page size and ordered by alertTime descending. The response includes related device information (id, deviceName) for each alert.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved alerts list',
    type: TowerCraneAlertsListResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid request parameters or user must have siteId or cicSiteId',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - Invalid or missing token',
  })
  async getAlerts(@Query() query: QueryTowerCraneAlertDto, @AuthUser() user: AuthUserType) {
    const userSiteId = user.siteId;
    const userCicSiteId = user.cicSiteId;

    const result = await this.towerCraneAlertsService.findAll(query, userSiteId, userCicSiteId);

    return {
      code: 10000,
      msg: 'success',
      data: result,
    };
  }

  /**
   * Get all distinct alert types from Tower Crane alerts
   * Only returns alert types for alerts in the user's site
   */
  @Get('alert-types')
  @ApiOperation({
    summary: 'Get all Tower Crane alert types',
    description:
      'Retrieve a list of all unique alert types that exist in Tower Crane alerts for the authenticated user\'s site (based on user.siteId or user.cicSiteId). ' +
      'Returns a sorted list of distinct alertType values. Useful for populating dropdowns or filter options in the UI.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved alert types list',
    type: TowerCraneAlertTypesResponseDto,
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

    const alertTypes = await this.towerCraneAlertsService.findAllAlertTypes(
      userSiteId,
      userCicSiteId,
    );

    return {
      code: 10000,
      msg: 'success',
      data: alertTypes,
    };
  }

  /**
   * Get a single Tower Crane alert by ID
   * Only returns alert if it belongs to the user's site
   */
  @Get(':id')
  @ApiOperation({
    summary: 'Get Tower Crane alert by ID',
    description:
      'Retrieve a single Tower Crane alert by its ID. Only returns the alert if it belongs to the authenticated user\'s site (based on user.siteId or user.cicSiteId).',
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
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid request parameters or user must have siteId or cicSiteId',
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

    const alert = await this.towerCraneAlertsService.findOne(id, userSiteId, userCicSiteId);

    return {
      code: 10000,
      msg: 'success',
      data: alert,
    };
  }
}
