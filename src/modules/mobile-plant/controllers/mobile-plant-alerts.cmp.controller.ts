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
import { MobilePlantAlertsService } from '../services/mobile-plant-alerts.service';
import { QueryMobilePlantAlertDto } from '../dto/query.mobile-plant-alert.param.dto';
import { MobilePlantAlertsListResponseDto } from '../dto/mobile-plant-alert.response.dto';
import { MobilePlantAlertTypesResponseDto } from '../dto/mobile-plant-alert-types.response.dto';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';

/**
 * CMP Controller for Mobile Plant alerts
 * Used by CMP users to view alerts on dashboard
 * Data access is restricted to user's site (siteId or cicSiteId)
 */
@ApiExcludeController()
@ApiTags('Mobile Plant (CMP)')
@Controller('cmp/mobile-plant/alerts')
@UseGuards(UmsAuthGuard)
@ApiSecurity('ums-auth')
export class MobilePlantAlertsCmpController {
  constructor(private readonly mobilePlantAlertsService: MobilePlantAlertsService) {}

  /**
   * Get list of Mobile Plant alerts with pagination and filtering
   * Only returns alerts for the user's site
   */
  @Get()
  @ApiOperation({
    summary: 'Get list of Mobile Plant alerts',
    description:
      'Retrieve a paginated list of Mobile Plant alerts. Only returns alerts for the authenticated user\'s site (based on user.siteId or user.cicSiteId). Supports filtering by device, alert type, level, status, and date range.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved alerts list',
    type: MobilePlantAlertsListResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid request parameters',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - Invalid or missing token',
  })
  async getAlerts(@Query() query: QueryMobilePlantAlertDto, @AuthUser() user: AuthUserType) {
    const userSiteId = user.siteId;
    const userCicSiteId = user.cicSiteId;

    const result = await this.mobilePlantAlertsService.findAll(query, userSiteId, userCicSiteId);

    return {
      code: 10000,
      msg: 'success',
      data: result,
    };
  }

  /**
   * Get all distinct alert types from Mobile Plant alerts
   * Only returns alert types for alerts in the user's site
   */
  @Get('alert-types')
  @ApiOperation({
    summary: 'Get all Mobile Plant alert types',
    description:
      'Retrieve a list of all unique alert types that exist in Mobile Plant alerts for the authenticated user\'s site (based on user.siteId or user.cicSiteId). ' +
      'Returns a sorted list of distinct alertType values. Useful for populating dropdowns or filter options in the UI.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved alert types list',
    type: MobilePlantAlertTypesResponseDto,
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

    const alertTypes = await this.mobilePlantAlertsService.findAllAlertTypes(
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
   * Get a single Mobile Plant alert by ID
   * Only returns alert if it belongs to the user's site
   */
  @Get(':id')
  @ApiOperation({
    summary: 'Get Mobile Plant alert by ID',
    description:
      'Retrieve a single Mobile Plant alert by its ID. Only returns the alert if it belongs to the authenticated user\'s site.',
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

    const alert = await this.mobilePlantAlertsService.findOne(id, userSiteId, userCicSiteId);

    return {
      code: 10000,
      msg: 'success',
      data: alert,
    };
  }
}
