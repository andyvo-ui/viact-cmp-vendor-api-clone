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
import { ConfinedSpaceAlertsService } from '../services/confined-space-alerts.service';
import { QueryConfinedSpaceAlertDto } from '../dto/query.confined-space-alert.param.dto';
import {
  ConfinedSpaceAlertsListResponseDto,
} from '../dto/confined-space-alert.response.dto';
import { ConfinedSpaceAlertTypesResponseDto } from '../dto/confined-space-alert-types.response.dto';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';

/**
 * CMP Controller for Confined Space alerts
 * Used by CMP users to view alerts on dashboard
 * Data access is restricted to user's site (siteId or cicSiteId)
 */
@ApiExcludeController()
@ApiTags('Confined Space (CMP)')
@Controller('cmp/confined-space/alerts')
@UseGuards(UmsAuthGuard)
@ApiSecurity('ums-auth')
export class ConfinedSpaceAlertsCmpController {
  constructor(private readonly confinedSpaceAlertsService: ConfinedSpaceAlertsService) {}

  /**
   * Get list of Confined Space alerts with pagination and filtering
   * Only returns alerts for the user's site
   */
  @Get()
  @ApiOperation({
    summary: 'Get list of Confined Space alerts',
    description:
      'Retrieve a paginated list of Confined Space alerts. Only returns alerts for the authenticated user\'s site (based on user.siteId or user.cicSiteId). Supports filtering by keyword search, alertType, alertStatus, date range, and sorting.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved alerts list',
    type: ConfinedSpaceAlertsListResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid request parameters',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - Invalid or missing token',
  })
  async getAlerts(@Query() query: QueryConfinedSpaceAlertDto, @AuthUser() user: AuthUserType) {
    const userSiteId = user.siteId;
    const userCicSiteId = user.cicSiteId;

    const result = await this.confinedSpaceAlertsService.findAllCmp(query, userSiteId, userCicSiteId);

    return {
      code: 10000,
      msg: 'success',
      data: result,
    };
  }

  /**
   * Get all distinct alert types from Confined Space alerts
   * Only returns alert types for alerts in the user's site
   */
  @Get('alert-types')
  @ApiOperation({
    summary: 'Get all Confined Space alert types',
    description:
      'Retrieve a list of all unique alert types that exist in Confined Space alerts for the authenticated user\'s site (based on user.siteId or user.cicSiteId). ' +
      'Returns a sorted list of distinct alertType values. Useful for populating dropdowns or filter options in the UI.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved alert types list',
    type: ConfinedSpaceAlertTypesResponseDto,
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

    const alertTypes = await this.confinedSpaceAlertsService.findAllAlertTypes(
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
   * Get a single Confined Space alert by ID
   * Only returns alert if it belongs to the user's site
   */
  @Get(':id')
  @ApiOperation({
    summary: 'Get Confined Space alert by ID',
    description:
      'Retrieve a single Confined Space alert by its ID. Only returns the alert if it belongs to the authenticated user\'s site.',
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

    const alert = await this.confinedSpaceAlertsService.findOneCmp(id, userSiteId, userCicSiteId);

    return {
      code: 10000,
      msg: 'success',
      data: alert,
    };
  }
}
