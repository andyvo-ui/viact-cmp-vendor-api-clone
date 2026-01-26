import { Controller, Get, HttpStatus, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags, ApiExcludeController } from '@nestjs/swagger';
import { MewpAlertsService } from '../services/mewp-alerts.service';
import { GetMewpAlertsDto } from '../dto/get-mewp-alerts.dto';
import { PaginationResponseDto } from 'src/common/dto/pagination.response.dto';
import { MewpAlertResponseDto } from '../dto/mewp-alert.response.dto';
import { MewpAlertPaginationResponseDto } from '../dto/mewp-alert-pagination.response.dto';
import { MewpAlertTypesResponseDto } from '../dto/mewp-alert-types.response.dto';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';

@ApiExcludeController()
@ApiTags('MEWP (CMP)')
@Controller('cmp/mewp/alerts')
@ApiBearerAuth()
@UseGuards(UmsAuthGuard)
export class MewpAlertsCmpController {
  constructor(private readonly mewpAlertsService: MewpAlertsService) { }

  @Get('alerts')
  @ApiOperation({
    summary: 'Get list of MEWP alerts',
    description: 'Retrieve a paginated list of MEWP alerts with optional search by keyword, date range filtering, and sorting.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'List of MEWP alerts retrieved successfully',
    type: MewpAlertPaginationResponseDto,
  })
  async getAlerts(
    @Query() query: GetMewpAlertsDto,
    @AuthUser() user: AuthUserType,
  ): Promise<PaginationResponseDto<MewpAlertResponseDto>> {
    const userSiteId = user.siteId;
    const userCicSiteId = user.cicSiteId;

    return this.mewpAlertsService.findAll(query, userSiteId, userCicSiteId);
  }

  @Get('alert-types')
  @ApiOperation({
    summary: 'Get all MEWP alert types',
    description:
      'Retrieve a list of all unique alert types that exist in MEWP alerts for the authenticated user\'s site (based on user.siteId or user.cicSiteId). ' +
      'Returns a sorted list of distinct alertType values. Useful for populating dropdowns or filter options in the UI.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved alert types list',
    type: MewpAlertTypesResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid request parameters or user must have siteId or cicSiteId',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - Invalid or missing token',
  })
  async getAlertTypes(@AuthUser() user: AuthUserType): Promise<MewpAlertTypesResponseDto> {
    const userSiteId = user.siteId;
    const userCicSiteId = user.cicSiteId;

    const alertTypes = await this.mewpAlertsService.findAllAlertTypes(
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