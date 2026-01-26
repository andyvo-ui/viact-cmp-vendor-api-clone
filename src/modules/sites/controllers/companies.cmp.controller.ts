import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  HttpStatus,
  UseGuards,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiSecurity,
  ApiQuery,
} from '@nestjs/swagger';
import { SitesService } from '../sites.service';
import { SetupVendorApiKeyDto } from '../dto/setup-vendor-api-key.param.dto';
import { VendorApiKeyResponseDto } from '../dto/vendor-api-key.response.dto';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';

/**
 * CMP Controller for Companies vendor API key management
 * Used by CMP users to setup vendor API keys for their company
 * Data access is restricted to user's site (siteId or cicSiteId from req.user)
 */
@ApiTags('Companies (CMP)')
@Controller('cmp/companies')
@UseGuards(UmsAuthGuard)
@ApiSecurity('ums-auth')
export class CompaniesCmpController {
  constructor(private readonly sitesService: SitesService) { }

  /**
   * Check if user has permission to access the requested company
   * User can access if:
   * - Their siteId matches the requested siteId, OR
   * - Their cicSiteId matches the requested cicSiteId, OR
   * - They have super_admin role
   */
  private checkCompanyAccess(
    user: AuthUserType,
    requestedSiteId?: string,
    requestedCicSiteId?: number,
  ): void {
    const isSuperAdmin = user.role === 'super_admin';
    const hasSiteIdMatch = requestedSiteId && user.siteId === requestedSiteId;
    const hasCicSiteIdMatch =
      requestedCicSiteId && user.cicSiteId === requestedCicSiteId;

    if (!isSuperAdmin && !hasSiteIdMatch && !hasCicSiteIdMatch) {
      throw new ForbiddenException(
        'You do not have permission to access this company.',
      );
    }
  }

  /**
   * Get company with settings and vendor API key
   * Returns company information with all settings and vendor key
   */
  @Get()
  @ApiOperation({
    summary: 'Get company with settings and vendor API key',
    description:
      'Retrieve company information including company settings and vendor API key. ' +
      'The company is identified by siteId or cicSiteId query parameter. ' +
      'User must have matching siteId/cicSiteId or super_admin role to access.',
  })
  @ApiQuery({
    name: 'siteId',
    required: false,
    type: String,
    description: 'Company siteId (external service site identifier)',
  })
  @ApiQuery({
    name: 'cicSiteId',
    required: false,
    type: Number,
    description: 'Company cicSiteId (CIC Site ID)',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved company with settings and vendor key',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Either siteId or cicSiteId query parameter is required',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'User does not have permission to access this company',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Company not found',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - Invalid or missing token',
  })
  async getCompanyWithSettingsAndVendorKey(
    @Query('siteId') siteId?: string,
    @Query('cicSiteId') cicSiteIdStr?: string,
    @AuthUser() user?: AuthUserType,
  ) {
    if (!siteId && !cicSiteIdStr) {
      throw new BadRequestException('Either siteId or cicSiteId query parameter is required');
    }

    if (!user) {
      throw new BadRequestException('User authentication context is required');
    }

    const cicSiteId = cicSiteIdStr ? parseInt(cicSiteIdStr, 10) : undefined;
    if (cicSiteIdStr && isNaN(cicSiteId!)) {
      throw new BadRequestException('cicSiteId must be a valid number');
    }

    this.checkCompanyAccess(user, siteId, cicSiteId);

    const result = await this.sitesService.findOneWithSettingsAndVendorKey(siteId, cicSiteId);

    return {
      code: 10000,
      msg: 'success',
      data: result,
    };
  }

  /**
   * Setup vendor API key for a company
   * Upsert operation: creates new key if not exists, updates if exists
   */
  @Post('vendor-api-key')
  @ApiOperation({
    summary: 'Setup vendor API key',
    description:
      'Setup or update vendor API key (OAuth2 credentials) for a company. ' +
      'This is an upsert operation - creates a new vendor key if it doesn\'t exist, or updates the existing one. ' +
      'The company is identified by siteId or cicSiteId query parameter. ' +
      'User must have matching siteId/cicSiteId or super_admin role to access.',
  })
  @ApiQuery({
    name: 'siteId',
    required: false,
    type: String,
    description: 'Company siteId (external service site identifier)',
  })
  @ApiQuery({
    name: 'cicSiteId',
    required: false,
    type: Number,
    description: 'Company cicSiteId (CIC Site ID)',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Vendor API key setup successfully',
    type: VendorApiKeyResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Either siteId or cicSiteId query parameter is required',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'User does not have permission to access this company',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Company not found',
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'Unauthorized - Invalid or missing token',
  })
  async setupVendorApiKey(
    @Body() dto: SetupVendorApiKeyDto,
    @Query('siteId') siteId?: string,
    @Query('cicSiteId') cicSiteIdStr?: string,
    @AuthUser() user?: AuthUserType,
  ) {
    if (!siteId && !cicSiteIdStr) {
      throw new BadRequestException('Either siteId or cicSiteId query parameter is required');
    }

    if (!user) {
      throw new BadRequestException('User authentication context is required');
    }

    const cicSiteId = cicSiteIdStr ? parseInt(cicSiteIdStr, 10) : undefined;
    if (cicSiteIdStr && isNaN(cicSiteId!)) {
      throw new BadRequestException('cicSiteId must be a valid number');
    }

    this.checkCompanyAccess(user, siteId, cicSiteId);

    const vendorKey = await this.sitesService.setupVendorApiKey(siteId, cicSiteId, dto);

    return {
      code: 10000,
      msg: 'success',
      data: vendorKey,
    };
  }
}
