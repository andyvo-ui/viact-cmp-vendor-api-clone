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
  ApiExcludeController,
} from '@nestjs/swagger';
import { OrganizationsService } from './organizations.service';
import { CreateOrganizationDto } from './dto/create.organization.param.dto';
import { UpdateOrganizationDto } from './dto/update.organization.param.dto';
import { QueryOrganizationDto } from './dto/list.organization.param.dto';
import { OAuth2Guard } from 'src/auth/guards/oauth2.guard';
import { PermissionGuard } from 'src/auth/guards/permission.guard';
import { RequirePermissions } from 'src/common/decorators/permissions.decorator';
import { PERMISSIONS } from 'src/common/constants/permissions.constant';

/**
 * Controller for managing hierarchical organization/site data
 */
@ApiExcludeController()
@ApiTags('Organizations')
@Controller('organizations')
// @UseGuards(OAuth2Guard, PermissionGuard)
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
    description:
      'Provides a paginated, canonical directory of the nested organization hierarchy for system discovery and synchronization',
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
  @Put(':id')
  @RequirePermissions(PERMISSIONS.ORGANIZATIONS.UPDATE)
  @ApiOperation({
    summary: 'Update an organization',
    description: "Update an existing organization's information",
  })
  @ApiParam({
    name: 'id',
    description: 'Internal system key for the organization',
    example: 'ORG-001',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Organization updated successfully',
  })
  async updateOrganization(@Param('id') id: string, @Body() updateDto: UpdateOrganizationDto) {
    const organization = await this.organizationsService.update(id, updateDto);
    return {
      code: 10000,
      msg: 'success',
      data: organization,
    };
  }

  /**
   * Delete an organization
   */
  @Delete(':id')
  @RequirePermissions(PERMISSIONS.ORGANIZATIONS.DELETE)
  @ApiOperation({
    summary: 'Delete an organization',
    description: 'Delete an organization (only if it has no children)',
  })
  @ApiParam({
    name: 'id',
    description: 'Internal system key for the organization',
    example: 'ORG-001',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Organization deleted successfully',
  })
  async deleteOrganization(@Param('id') id: string) {
    await this.organizationsService.remove(id);
    return {
      code: 10000,
      msg: 'success',
      data: null,
    };
  }
}
