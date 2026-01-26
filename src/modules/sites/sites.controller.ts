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
  ParseIntPipe,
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
import { SitesService } from './sites.service';
import { CreateSiteDto } from './dto/create.site.param.dto';
import { UpdateSiteDto } from './dto/update.site.param.dto';
import { QuerySiteDto } from './dto/list.site.param.dto';
import { OAuth2Guard } from 'src/auth/guards/oauth2.guard';
import { PermissionGuard } from 'src/auth/guards/permission.guard';
import { RequirePermissions } from 'src/common/decorators/permissions.decorator';
import { PERMISSIONS } from 'src/common/constants/permissions.constant';

/**
 * Controller for managing sites
 */
@ApiExcludeController()
@ApiTags('Sites')
@Controller('sites')
// @UseGuards(OAuth2Guard, PermissionGuard)
@ApiBearerAuth()
export class SitesController {
  constructor(private readonly sitesService: SitesService) {}

  /**
   * Query site information list with pagination
   */
  @Get()
  @RequirePermissions(PERMISSIONS.SITES.READ)
  @ApiOperation({
    summary: 'Query site information list',
    description: 'Provides a paginated list of sites with filtering options',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved site list',
  })
  async querySiteList(@Query() query: QuerySiteDto) {
    const result = await this.sitesService.findAll(query);
    return {
      code: 10000,
      msg: 'success',
      data: result,
    };
  }

  /**
   * Get site by id
   */
  @Get(':id')
  @RequirePermissions(PERMISSIONS.SITES.READ)
  @ApiOperation({
    summary: 'Get site by id',
    description: 'Retrieve a single site using its unique identifier',
  })
  @ApiParam({
    name: 'id',
    description: 'Site unique identifier',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiQuery({
    name: 'includeOrg',
    required: false,
    type: Boolean,
    description: 'Include organization details',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved company',
  })
  async getSiteById(@Param('id') id: string, @Query('includeOrg') includeOrg?: boolean) {
    const site = await this.sitesService.findOne(id, includeOrg);
    return {
      code: 10000,
      msg: 'success',
      data: site,
    };
  }

  /**
   * Get site by cicSiteId
   */
  @Get('by-cic-site-id/:cicSiteId')
  @RequirePermissions(PERMISSIONS.SITES.READ)
  @ApiOperation({
    summary: 'Get site by cicSiteId',
    description:
      'Retrieve a single site using the universal industry-standard key (cicSiteId) - preferred for cross-platform compatibility',
  })
  @ApiParam({
    name: 'cicSiteId',
    description: 'Universal industry-standard key (CIC Site ID)',
    type: Number,
    example: 1000000001,
  })
  @ApiQuery({
    name: 'includeOrg',
    required: false,
    type: Boolean,
    description: 'Include organization details',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved site',
  })
  async getSiteByCicSiteId(
    @Param('cicSiteId', ParseIntPipe) cicSiteId: number,
    @Query('includeOrg') includeOrg?: boolean,
  ) {
    const site = await this.sitesService.findByCicSiteId(cicSiteId, includeOrg);
    return {
      code: 10000,
      msg: 'success',
      data: site,
    };
  }

  /**
   * Create a new site
   */
  @Post()
  @RequirePermissions(PERMISSIONS.SITES.CREATE)
  @ApiOperation({
    summary: 'Create a new site',
    description: 'Create a new site with the provided information',
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Site created successfully',
  })
  async createSite(@Body() createDto: CreateSiteDto) {
    const site = await this.sitesService.create(createDto);
    return {
      code: 10000,
      msg: 'success',
      data: site,
    };
  }

  /**
   * Update a site
   */
  @Put(':id')
  @RequirePermissions(PERMISSIONS.SITES.UPDATE)
  @ApiOperation({
    summary: 'Update a site',
    description: "Update an existing site's information",
  })
  @ApiParam({
    name: 'id',
    description: 'Site unique identifier',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Site updated successfully',
  })
  async updateSite(@Param('id') id: string, @Body() updateDto: UpdateSiteDto) {
    const site = await this.sitesService.update(id, updateDto);
    return {
      code: 10000,
      msg: 'success',
      data: site,
    };
  }

  /**
   * Delete a site
   */
  @Delete(':id')
  @RequirePermissions(PERMISSIONS.SITES.DELETE)
  @ApiOperation({
    summary: 'Delete a site',
    description: 'Delete a site by its unique identifier',
  })
  @ApiParam({
    name: 'id',
    description: 'Site unique identifier',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Site deleted successfully',
  })
  async deleteSite(@Param('id') id: string) {
    await this.sitesService.remove(id);
    return {
      code: 10000,
      msg: 'success',
      data: null,
    };
  }
}
