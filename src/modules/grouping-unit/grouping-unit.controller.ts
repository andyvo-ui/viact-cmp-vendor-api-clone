import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Param,
  Body,
  HttpCode,
  HttpStatus,
  Query,
  Request,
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
import { GroupingUnitService } from './grouping-unit.service';
import { CreateGroupingUnitDto } from './dtos/create-grouping-unit.dto';
import { UpdateGroupingUnitDto } from './dtos/update-grouping-unit.dto';
import {
  GroupingUnitResponseDto,
  GroupingUnitTreeResponseDto,
} from './dtos/grouping-unit-response.dto';
import { AddGroupingUnitCompaniesDto } from './dtos/add-grouping-unit-companies.dto';
import { CreateGroupingLevelDto } from './dtos/create-grouping-level.dto';
import { UpdateGroupingLevelDto } from './dtos/update-grouping-level.dto';
import { GroupingUnit } from 'src/database/models/grouping-unit.model';
import { Company } from 'src/database/models/company.model';
import { GroupingLevel } from 'src/database/models/grouping-level.model';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { RawResponse } from 'src/common/decorators/raw-response.decorator';

@ApiTags('Grouping Unit')
@ApiBearerAuth()
@Controller('grouping-unit')
@UseGuards(UmsAuthGuard)
export class GroupingUnitController {
  constructor(private readonly groupingUnitService: GroupingUnitService) {}

  @Post()
  @RawResponse()
  @ApiOperation({
    summary: 'Create a new grouping unit',
    description: 'Creates a new grouping unit in the hierarchy',
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Grouping unit created successfully',
    type: GroupingUnit,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input data',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Level or parent unit not found',
  })
  async createGroupingUnit(
    @Body() createDto: CreateGroupingUnitDto,
  ): Promise<GroupingUnit> {
    return await this.groupingUnitService.createGroupingUnit(createDto);
  }

  @Get('unit/:unitId')
  @RawResponse()
  @ApiOperation({
    summary: 'Get grouping unit tree from a unit',
    description:
      'Returns the hierarchical structure of grouping units starting from the specified unit',
  })
  @ApiParam({
    name: 'unitId',
    description: 'Grouping Unit ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Grouping unit tree retrieved successfully',
    type: GroupingUnitTreeResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Grouping unit not found',
  })
  async getGroupingUnitTree(
    @Request() req,
    @Param('unitId') unitId: string,
  ): Promise<GroupingUnitTreeResponseDto> {
    return await this.groupingUnitService.getGroupingUnitTree(
      unitId,
      req.user?.email,
      req.user?.isSuperAdmin,
    );
  }

  @Get('unit/:unitId/root')
  @RawResponse()
  @ApiOperation({
    summary: 'Get root unit of a grouping unit',
    description:
      'Returns the root grouping unit in the hierarchy for the specified unit',
  })
  @ApiParam({
    name: 'unitId',
    description: 'Grouping Unit ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Root grouping unit retrieved successfully',
    type: GroupingUnit,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Grouping unit not found',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Requested unit is inactive',
  })
  async getRootUnitById(
    @Param('unitId') unitId: string,
  ): Promise<GroupingUnit> {
    return await this.groupingUnitService.getRootUnitById(unitId);
  }

  @Put(':id')
  @ApiOperation({
    summary: 'Update grouping unit',
    description:
      'Updates name, metadata, and other properties of a grouping unit',
  })
  @ApiParam({
    name: 'id',
    description: 'Grouping Unit ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Grouping unit updated successfully',
    type: GroupingUnit,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input data',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Grouping unit not found',
  })
  async updateGroupingUnit(
    @Param('id') id: string,
    @Body() updateDto: UpdateGroupingUnitDto,
  ): Promise<GroupingUnit> {
    return await this.groupingUnitService.updateGroupingUnit(id, updateDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete grouping unit',
    description:
      'Deletes a grouping unit. Cannot delete units that have children.',
  })
  @ApiParam({
    name: 'id',
    description: 'Grouping Unit ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Grouping unit deleted successfully',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Cannot delete unit that has children',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Grouping unit not found',
  })
  async deleteGroupingUnit(@Param('id') id: string): Promise<void> {
    await this.groupingUnitService.deleteGroupingUnit(id);
  }

  @Put(':id/move')
  @ApiOperation({
    summary: 'Move grouping unit to a new parent',
    description:
      'Moves a grouping unit to a different parent unit within the same root hierarchy',
  })
  @ApiParam({
    name: 'id',
    description: 'Grouping Unit ID to move',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiQuery({
    name: 'newParentId',
    description: 'New parent unit ID (optional - null to move to root level)',
    required: false,
    example: '123e4567-e89b-12d3-a456-426614174001',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Grouping unit moved successfully',
    type: GroupingUnit,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description:
      'Invalid move operation (circular reference, move to project, etc.)',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Grouping unit or new parent not found',
  })
  async moveGroupingUnit(
    @Param('id') id: string,
    @Query('newParentId') newParentId?: string,
  ): Promise<GroupingUnit> {
    return await this.groupingUnitService.moveGroupingUnit(id, newParentId);
  }

  @Get('companies/:id')
  @RawResponse()
  @ApiOperation({
    summary: 'Get companies by grouping unit ID',
    description:
      'Returns a list of companies assigned to the specified grouping unit',
  })
  @ApiParam({
    name: 'id',
    description: 'Grouping Unit ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Companies retrieved successfully',
    type: [Company],
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Grouping unit not found',
  })
  async getCompaniesByUnitId(
    @Request() req,
    @Param('id') id: string,
  ): Promise<Company[]> {
    return await this.groupingUnitService.getCompaniesByUnitId(
      id,
      req.user?.email,
      req.user?.isSuperAdmin,
    );
  }

  @Get('roots')
  @RawResponse()
  @ApiOperation({
    summary: 'List root grouping units',
    description: 'Returns all active root-level grouping units',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Root grouping units retrieved successfully',
    type: [GroupingUnitResponseDto],
  })
  async getRootUnits(@Request() req): Promise<GroupingUnitResponseDto[]> {
    return await this.groupingUnitService.getRootUnits(
      req.user?.email,
      req.user?.isSuperAdmin,
    );
  }

  @Get('levels')
  @RawResponse()
  @ApiOperation({
    summary: 'List grouping levels',
    description: 'Returns the available grouping levels ordered by hierarchy',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Grouping levels retrieved successfully',
    type: [GroupingLevel],
  })
  async getGroupingLevels(): Promise<GroupingLevel[]> {
    return await this.groupingUnitService.getLevels();
  }

  @Post('levels')
  @ApiOperation({
    summary: 'Create a grouping level',
    description:
      'Creates a new grouping level and inserts it at the requested position in the hierarchy',
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Grouping level created successfully',
    type: GroupingLevel,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid insert position or payload',
  })
  async createGroupingLevel(
    @Body() body: CreateGroupingLevelDto,
  ): Promise<GroupingLevel> {
    return await this.groupingUnitService.createLevel(body);
  }

  @Patch('levels/:id')
  @ApiOperation({
    summary: 'Update grouping level',
    description:
      'Updates the level metadata or reorders it relative to another level',
  })
  @ApiParam({
    name: 'id',
    description: 'Grouping level ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Grouping level updated successfully',
    type: GroupingLevel,
  })
  async updateGroupingLevel(
    @Param('id') id: string,
    @Body() body: UpdateGroupingLevelDto,
  ): Promise<GroupingLevel> {
    return await this.groupingUnitService.updateLevel(id, body);
  }

  @Delete('levels/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete grouping level',
    description:
      'Deletes the grouping level. Levels that are in use by grouping units cannot be removed.',
  })
  @ApiParam({
    name: 'id',
    description: 'Grouping level ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Grouping level deleted successfully',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Cannot delete a level that still has units assigned',
  })
  async deleteGroupingLevel(@Param('id') id: string): Promise<void> {
    await this.groupingUnitService.deleteLevel(id);
  }

  @Post(':id/companies')
  @ApiOperation({
    summary: 'Attach companies to a grouping unit',
    description:
      'Adds one or more companies to the specified grouping unit and propagates the assignment up the hierarchy',
  })
  @ApiParam({
    name: 'id',
    description: 'Grouping Unit ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Companies attached successfully',
    type: GroupingUnit,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input data',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Grouping unit not found',
  })
  async addCompaniesToUnit(
    @Param('id') id: string,
    @Body() body: AddGroupingUnitCompaniesDto,
  ): Promise<GroupingUnit> {
    return await this.groupingUnitService.addCompaniesToUnit(
      id,
      body.company_codes,
    );
  }

  @Delete(':id/companies/:companyCode')
  @ApiOperation({
    summary: 'Remove a company from a grouping unit',
    description:
      'Removes the company from the specified unit and rebalances ancestor links as needed',
  })
  @ApiParam({
    name: 'id',
    description: 'Grouping Unit ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiParam({
    name: 'companyCode',
    description: 'Company code to remove',
    example: 'COMP-001',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Company removed successfully',
    type: GroupingUnit,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Grouping unit not found',
  })
  async removeCompanyFromUnit(
    @Param('id') id: string,
    @Param('companyCode') companyCode: string,
  ): Promise<GroupingUnit> {
    return await this.groupingUnitService.removeCompanyFromUnit(
      id,
      companyCode,
    );
  }

  @Get(':id/stats')
  @ApiOperation({
    summary: 'Get statistics for a single grouping unit',
    description:
      'Returns total alerts and total devices (broken down by type) for a specific grouping unit',
  })
  @ApiParam({
    name: 'id',
    description: 'Grouping Unit ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Statistics retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        total_alerts: { type: 'number' },
        total_devices: { type: 'number' },
        cameras: { type: 'number' },
        smart_watches: { type: 'number' },
        gas_meters: { type: 'number' },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Grouping unit not found',
  })
  async getSingleUnitStats(
    @Request() req,
    @Param('id') id: string,
  ): Promise<{
    total_alerts: number;
    total_devices: number;
    cameras: number;
    smart_watches: number;
    gas_meters: number;
    digital_tracking: number;
    smart_locks: number;
  }> {
    return await this.groupingUnitService.getSingleUnitStats(
      id,
      req.user?.email,
      req.user?.isSuperAdmin,
    );
  }

  @Get(':id')
  @RawResponse()
  @ApiOperation({
    summary: 'Get grouping unit by ID',
    description: 'Returns detailed information about a specific grouping unit',
  })
  @ApiParam({
    name: 'id',
    description: 'Grouping Unit ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Grouping unit retrieved successfully',
    type: GroupingUnit,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Grouping unit not found',
  })
  async getGroupingUnitById(@Param('id') id: string): Promise<GroupingUnit> {
    return await this.groupingUnitService.getGroupingUnitById(id);
  }

  @Get('unit/:unitId/available-companies')
  @ApiOperation({
    summary: 'Get companies not assigned to any grouping unit',
    description:
      'Returns a list of companies in the root hierarchy that are not yet assigned to any grouping unit',
  })
  @ApiParam({
    name: 'unitId',
    description: 'Grouping Unit ID (to determine root hierarchy)',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Available companies retrieved successfully',
    type: [Company],
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Grouping unit not found',
  })
  async getAvailableCompanies(
    @Request() req,
    @Param('unitId') unitId: string,
  ): Promise<Company[]> {
    return await this.groupingUnitService.getCompaniesNotInUnit(
      unitId,
      req.user?.email,
      req.user?.isSuperAdmin,
    );
  }

  @Get('admin/test')
  @ApiOperation({
    summary: 'Admin test endpoint',
    description: 'Smoke test endpoint for grouping unit module',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Grouping unit module is working',
  })
  async adminTest(): Promise<{ message: string; timestamp: string }> {
    return {
      message: 'Grouping unit module is working correctly',
      timestamp: new Date().toISOString(),
    };
  }

  @Get('unit/:unitId/stats')
  @ApiOperation({
    summary: 'Get statistics for grouping unit tree',
    description:
      'Returns total alerts and total devices (broken down by type) for all units in the tree starting from the specified unit',
  })
  @ApiParam({
    name: 'unitId',
    description: 'Grouping Unit ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Statistics retrieved successfully',
    schema: {
      type: 'object',
      additionalProperties: {
        type: 'object',
        properties: {
          total_alerts: { type: 'number' },
          total_devices: { type: 'number' },
          cameras: { type: 'number' },
          smart_watches: { type: 'number' },
          gas_meters: { type: 'number' },
          digital_tracking: { type: 'number' },
          smart_locks: { type: 'number' },
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Grouping unit not found',
  })
  async getUnitStats(
    @Request() req,
    @Param('unitId') unitId: string,
  ): Promise<
    Record<
      string,
      {
        total_alerts: number;
        total_devices: number;
        cameras: number;
        smart_watches: number;
        gas_meters: number;
        digital_tracking: number;
        smart_locks: number;
      }
    >
  > {
    const statsMap = await this.groupingUnitService.getUnitStats(
      unitId,
      req.user?.email,
      req.user?.isSuperAdmin,
    );
    const result: Record<
      string,
      {
        total_alerts: number;
        total_devices: number;
        cameras: number;
        smart_watches: number;
        gas_meters: number;
        digital_tracking: number;
        smart_locks: number;
      }
    > = {};
    for (const [key, value] of statsMap.entries()) {
      result[key] = value;
    }
    return result;
  }

  @Get(':id/feature-flags')
  @RawResponse()
  @ApiOperation({ summary: 'Get aggregated feature flags for a grouping unit' })
  @ApiQuery({
    name: 'keys',
    description: 'Comma-separated list of company_settings keys',
    required: true,
  })
  async getFeatureFlags(
    @Param('id') id: string,
    @Query('keys') keys: string,
  ): Promise<Record<string, boolean>> {
    const keyList = (keys || '')
      .split(',')
      .map((k) => k.trim())
      .filter(Boolean);
    return this.groupingUnitService.getFeatureFlags(id, keyList);
  }
}
