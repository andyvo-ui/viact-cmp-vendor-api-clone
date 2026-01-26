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
import { EPermitService } from '../services/e-permit.service';
import { QueryEPermitDto } from '../dto/query.e-permit.param.dto';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';

/**
 * CMP Controller for E-Permits
 * Used by CMP users to view e-permits on dashboard
 * Data access is restricted to user's site (siteId or cicSiteId)
 */
@ApiExcludeController()
@ApiTags('E-Permit (CMP)')
@Controller('cmp/e-permits')
@UseGuards(UmsAuthGuard)
@ApiSecurity('ums-auth')
export class EPermitCmpController {
  constructor(private readonly ePermitService: EPermitService) {}

  /**
   * Get list of E-Permits with pagination and filtering
   * Only returns e-permits for the user's site
   */
  @Get()
  @ApiOperation({
    summary: 'Get list of E-Permits',
    description:
      'Retrieve a paginated list of E-Permits. Only returns e-permits for the authenticated user\'s site (based on user.siteId or user.cicSiteId). ' +
      'Supports filtering by permit status(es) (permitStatus or status - comma-separated values: 1-Applied for, 2-Under approval, 3-Effective, 4-Cancelled, 5-Expired but not cancelled), ' +
      'and keyword search (keyword - searches across epermitId and epermitName fields). ' +
      'Results are paginated with configurable page size and can be sorted by createdAt, expirationTime, createTime, or epermitName in ascending or descending order.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved e-permits list',
    schema: {
      type: 'object',
      properties: {
        code: { type: 'number', example: 10000 },
        msg: { type: 'string', example: 'success' },
        data: {
          type: 'object',
          properties: {
            data: {
              type: 'array',
              items: { type: 'object' },
            },
            total: { type: 'number', example: 100 },
            page: { type: 'number', example: 1 },
            pageSize: { type: 'number', example: 20 },
            totalPages: { type: 'number', example: 5 },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid request parameters or user must have siteId or cicSiteId',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - Invalid or missing token',
  })
  async getEPermits(@Query() query: QueryEPermitDto, @AuthUser() user: AuthUserType) {
    const userSiteId = user.siteId;
    const userCicSiteId = user.cicSiteId;

    const result = await this.ePermitService.findAll(query, userSiteId, userCicSiteId);

    return {
      code: 10000,
      msg: 'success',
      data: result,
    };
  }
}
