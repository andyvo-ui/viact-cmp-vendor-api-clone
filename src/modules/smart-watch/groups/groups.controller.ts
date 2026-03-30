import { Controller, Get, Post, Put, Delete, Body, Param, Query, Request, HttpCode, HttpStatus } from '@nestjs/common';
import { GroupsService } from './groups.service';
import { CreateGroupDto } from './dto/create-group.dto';
import { UpdateGroupDto } from './dto/update-group.dto';
import { AssignDevicesToGroupDto } from './dto/assign-devices.dto';
import { RawResponse } from '../../../common/decorators/raw-response.decorator';

@RawResponse()
@Controller('api/smart-watch/smart-watch-groups')
export class GroupsController {
  constructor(private readonly groupsService: GroupsService) {}

  /**
   * GET /api/smart-watch/smart-watch-groups
   * List all groups for a company
   */
  @Get()
  async listGroups(@Query('company_code') companyCode: string) {
    return this.groupsService.listGroups(companyCode);
  }

  /**
   * POST /api/smart-watch/smart-watch-groups
   * Create new group
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createGroup(@Body() dto: CreateGroupDto) {
    return this.groupsService.createGroup(dto);
  }

  /**
   * GET /api/smart-watch/smart-watch-groups/:id
   * Get group by ID with device list
   */
  @Get(':id')
  async getGroupById(
    @Param('id') id: string,
    @Query('company_code') companyCode: string,
  ) {
    return this.groupsService.getGroupById(id, companyCode);
  }

  /**
   * PUT /api/smart-watch/smart-watch-groups/:id
   * Update group
   */
  @Put(':id')
  async updateGroup(
    @Param('id') id: string,
    @Query('company_code') companyCode: string,
    @Body() dto: UpdateGroupDto,
  ) {
    return this.groupsService.updateGroup(id, companyCode, dto);
  }

  /**
   * DELETE /api/smart-watch/smart-watch-groups/:id
   * Soft delete group
   */
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async deleteGroup(
    @Param('id') id: string,
    @Query('company_code') companyCode: string,
  ) {
    return this.groupsService.deleteGroup(id, companyCode);
  }

  /**
   * POST /api/smart-watch/smart-watch-groups/:id/devices
   * Assign devices to group (replace existing)
   */
  @Post(':id/devices')
  @HttpCode(HttpStatus.OK)
  async assignDevices(
    @Param('id') groupId: string,
    @Query('company_code') companyCode: string,
    @Body() dto: AssignDevicesToGroupDto,
  ) {
    return this.groupsService.assignDevicesToGroup(groupId, companyCode, dto.device_sns);
  }

  /**
   * POST /api/smart-watch/smart-watch-groups/:id/devices/add
   * Add devices to group (append)
   */
  @Post(':id/devices/add')
  @HttpCode(HttpStatus.OK)
  async addDevices(
    @Param('id') groupId: string,
    @Query('company_code') companyCode: string,
    @Body() dto: AssignDevicesToGroupDto,
  ) {
    return this.groupsService.addDevicesToGroup(groupId, companyCode, dto.device_sns);
  }

  /**
   * POST /api/smart-watch/smart-watch-groups/:id/devices/remove
   * Remove devices from group
   */
  @Post(':id/devices/remove')
  @HttpCode(HttpStatus.OK)
  async removeDevices(
    @Param('id') groupId: string,
    @Query('company_code') companyCode: string,
    @Body() dto: AssignDevicesToGroupDto,
  ) {
    return this.groupsService.removeDevicesFromGroup(groupId, companyCode, dto.device_sns);
  }
}
