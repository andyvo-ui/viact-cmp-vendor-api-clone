import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { OrganizationsService } from './organizations.service';
import { CreateOrganizationDto } from './dto/create.organization.param.dto';
import { UpdateOrganizationDto } from './dto/update.organization.param.dto';
import { QueryOrganizationDto } from './dto/list.organization.param.dto';
import { OAuth2Guard } from 'src/auth/guards/oauth2.guard';
import { PermissionsGuard } from 'src/auth/guards/permissions.guard';
import { RequirePermissions } from 'src/common/decorators/permissions.decorator';
import { PERMISSIONS } from 'src/common/constants/permissions.constant';

/**
 * Controller for managing hierarchical organization/site data
 */
@ApiTags('Organizations')
@Controller('organizations')
@UseGuards(OAuth2Guard, PermissionsGuard)
@ApiBearerAuth()
export class OrganizationsController {
  constructor(private readonly organizationsService: OrganizationsService) {}

  /**
   * Query organization information list with pagination
   * Endpoint: queryOrgInfoList
   */
  @Get()
  @RequirePermissions(PERMISSIONS.ORGANIZATIONS.READ)
  @ApiOperation({
    summary: 'Query organization information list',
    description: 'Provides a paginated, canonical directory of the nested organization hierarchy for system discovery and synchronization',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved organization list',
  })
  async queryOrgInfoList(@Query() query: QueryOrganizationDto) {
    const result = await this.organizationsService.findAll(query);
    return {
      code: 10000,
      msg: 'success',
      data: result,
    };
  }

  /**
   * Get organization by siteId
   */
  @Get('by-site-id/:siteId')
  @RequirePermissions(PERMISSIONS.ORGANIZATIONS.READ)
  @ApiOperation({
    summary: 'Get organization by siteId',
    description: 'Retrieve a single organization using the internal system key (siteId)',
  })
  @ApiParam({
    name: 'siteId',
    description: 'Internal system key for the organization',
    example: 'ORG-001',
  })
  @ApiQuery({
    name: 'includeChildren',
    required: false,
    type: Boolean,
    description: 'Include immediate child organizations',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved organization',
  })
  async getOrganizationBySiteId(
    @Param('siteId') siteId: string,
    @Query('includeChildren') includeChildren?: boolean,
  ) {
    const organization = await this.organizationsService.findOne(siteId, includeChildren);
    return {
      code: 10000,
      msg: 'success',
      data: organization,
    };
  }

  /**
   * Get organization by cicSiteId
   */
  @Get('by-cic-site-id/:cicSiteId')
  @RequirePermissions(PERMISSIONS.ORGANIZATIONS.READ)
  @ApiOperation({
    summary: 'Get organization by cicSiteId',
    description: 'Retrieve a single organization using the universal industry-standard key (cicSiteId) - preferred for cross-platform compatibility',
  })
  @ApiParam({
    name: 'cicSiteId',
    description: 'Universal industry-standard key (CIC Site ID)',
    example: 1234567890,
  })
  @ApiQuery({
    name: 'includeChildren',
    required: false,
    type: Boolean,
    description: 'Include immediate child organizations',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved organization',
  })
  async getOrganizationByCicSiteId(
    @Param('cicSiteId') cicSiteId: number,
    @Query('includeChildren') includeChildren?: boolean,
  ) {
    const organization = await this.organizationsService.findByCicSiteId(cicSiteId, includeChildren);
    return {
      code: 10000,
      msg: 'success',
      data: organization,
    };
  }

  /**
   * Get complete hierarchy tree for an organization
   */
  @Get(':siteId/hierarchy')
  @RequirePermissions(PERMISSIONS.ORGANIZATIONS.READ)
  @ApiOperation({
    summary: 'Get complete hierarchy tree',
    description: 'Retrieve the complete nested hierarchy tree starting from the specified organization',
  })
  @ApiParam({
    name: 'siteId',
    description: 'Internal system key for the organization',
    example: 'ORG-001',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved organization hierarchy',
  })
  async getHierarchyTree(@Param('siteId') siteId: string) {
    const tree = await this.organizationsService.getHierarchyTree(siteId);
    return {
      code: 10000,
      msg: 'success',
      data: tree,
    };
  }

  /**
   * Get ancestors of an organization
   */
  @Get(':siteId/ancestors')
  @RequirePermissions(PERMISSIONS.ORGANIZATIONS.READ)
  @ApiOperation({
    summary: 'Get ancestor organizations',
    description: 'Retrieve all parent organizations up to the root level',
  })
  @ApiParam({
    name: 'siteId',
    description: 'Internal system key for the organization',
    example: 'DEPT-001',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved ancestors',
  })
  async getAncestors(@Param('siteId') siteId: string) {
    const ancestors = await this.organizationsService.getAncestors(siteId);
    return {
      code: 10000,
      msg: 'success',
      data: ancestors,
    };
  }

  /**
   * Get descendants of an organization
   */
  @Get(':siteId/descendants')
  @RequirePermissions(PERMISSIONS.ORGANIZATIONS.READ)
  @ApiOperation({
    summary: 'Get descendant organizations',
    description: 'Retrieve all child organizations at any depth level',
  })
  @ApiParam({
    name: 'siteId',
    description: 'Internal system key for the organization',
    example: 'ORG-001',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved descendants',
  })
  async getDescendants(@Param('siteId') siteId: string) {
    const descendants = await this.organizationsService.getDescendants(siteId);
    return {
      code: 10000,
      msg: 'success',
      data: descendants,
    };
  }

  /**
   * Create a new organization
   */
  @Post()
  @RequirePermissions(PERMISSIONS.ORGANIZATIONS.CREATE)
  @ApiOperation({
    summary: 'Create a new organization',
    description: 'Create a new organization, project, or department in the hierarchy',
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Organization created successfully',
  })
  async createOrganization(@Body() createDto: CreateOrganizationDto) {
    const organization = await this.organizationsService.create(createDto);
    return {
      code: 10000,
      msg: 'success',
      data: organization,
    };
  }

  /**
   * Update an organization
   */
  @Put(':siteId')
  @RequirePermissions(PERMISSIONS.ORGANIZATIONS.UPDATE)
  @ApiOperation({
    summary: 'Update an organization',
    description: 'Update an existing organization\'s information',
  })
  @ApiParam({
    name: 'siteId',
    description: 'Internal system key for the organization',
    example: 'ORG-001',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Organization updated successfully',
  })
  async updateOrganization(
    @Param('siteId') siteId: string,
    @Body() updateDto: UpdateOrganizationDto,
  ) {
    const organization = await this.organizationsService.update(siteId, updateDto);
    return {
      code: 10000,
      msg: 'success',
      data: organization,
    };
  }

  /**
   * Delete an organization
   */
  @Delete(':siteId')
  @RequirePermissions(PERMISSIONS.ORGANIZATIONS.DELETE)
  @ApiOperation({
    summary: 'Delete an organization',
    description: 'Delete an organization (only if it has no children)',
  })
  @ApiParam({
    name: 'siteId',
    description: 'Internal system key for the organization',
    example: 'ORG-001',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Organization deleted successfully',
  })
  async deleteOrganization(@Param('siteId') siteId: string) {
    await this.organizationsService.remove(siteId);
    return {
      code: 10000,
      msg: 'success',
      data: null,
    };
  }
}

