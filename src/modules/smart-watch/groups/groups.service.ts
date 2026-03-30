import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { SmartMonitoringDeviceGroup } from '../../../database/models/smart-monitoring-device-group.model';
import { SmartMonitoringDeviceGroupDevice } from '../../../database/models/smart-monitoring-device-group-device.model';
import { SmartMonitoringDevice } from '../../../database/models/smart-monitoring-device.model';
import { ISmartWatchGroup, IGroupWithDevices } from './interfaces/groups.interface';
import { CreateGroupDto } from './dto/create-group.dto';
import { UpdateGroupDto } from './dto/update-group.dto';
import { stripDeviceSnPrefix, addDeviceSnPrefix } from '../utils/device-sn.utils';
import { v4 as uuidv4 } from 'uuid';
import { Op } from 'sequelize';

@Injectable()
export class GroupsService {
  constructor(
    @InjectModel(SmartMonitoringDeviceGroup)
    private readonly groupModel: typeof SmartMonitoringDeviceGroup,
    @InjectModel(SmartMonitoringDeviceGroupDevice)
    private readonly groupDeviceModel: typeof SmartMonitoringDeviceGroupDevice,
    @InjectModel(SmartMonitoringDevice)
    private readonly deviceModel: typeof SmartMonitoringDevice,
  ) {}

  /**
   * List all groups for a company
   */
  async listGroups(companyCode: string): Promise<ISmartWatchGroup[]> {
    const groups = await this.groupModel.findAll({
      where: {
        siteId: companyCode,
        isDeleted: false,
      },
      include: [
        {
          model: SmartMonitoringDeviceGroupDevice,
          as: 'groupDevices',
          attributes: ['deviceSn'],
        },
      ],
      order: [['createdAt', 'DESC']],
    });

    return groups.map(group => this.transformToISmartWatchGroup(group));
  }

  /**
   * Get group by ID with devices
   */
  async getGroupById(groupId: string, companyCode: string): Promise<IGroupWithDevices> {
    const group = await this.groupModel.findOne({
      where: {
        id: groupId,
        siteId: companyCode,
        isDeleted: false,
      },
      include: [
        {
          model: SmartMonitoringDeviceGroupDevice,
          as: 'groupDevices',
          attributes: ['deviceSn'],
        },
      ],
    });

    if (!group) {
      throw new NotFoundException(`Group with id ${groupId} not found`);
    }

    const transformed = this.transformToISmartWatchGroup(group);

    // Get device serial numbers without prefix
    const deviceSns = group.groupDevices?.map(gd => stripDeviceSnPrefix(gd.deviceSn)) || [];

    return {
      ...transformed,
      devices: deviceSns,
    };
  }

  /**
   * Create new group
   */
  async createGroup(dto: CreateGroupDto): Promise<ISmartWatchGroup> {
    // Check if group name already exists for this company
    const existing = await this.groupModel.findOne({
      where: {
        siteId: dto.company_code,
        name: dto.name,
        isDeleted: false,
      },
    });

    if (existing) {
      throw new BadRequestException(`Group with name "${dto.name}" already exists`);
    }

    const group = await this.groupModel.create({
      id: uuidv4(),
      siteId: dto.company_code,
      name: dto.name,
      description: dto.description || null,
      isDeleted: false,
    });

    return this.transformToISmartWatchGroup(group);
  }

  /**
   * Update group
   */
  async updateGroup(groupId: string, companyCode: string, dto: UpdateGroupDto): Promise<ISmartWatchGroup> {
    const group = await this.groupModel.findOne({
      where: {
        id: groupId,
        siteId: companyCode,
        isDeleted: false,
      },
    });

    if (!group) {
      throw new NotFoundException(`Group with id ${groupId} not found`);
    }

    // Check if new name conflicts with existing group
    if (dto.name && dto.name !== group.name) {
      const existing = await this.groupModel.findOne({
        where: {
          siteId: companyCode,
          name: dto.name,
          isDeleted: false,
          id: { [Op.ne]: groupId },
        },
      });

      if (existing) {
        throw new BadRequestException(`Group with name "${dto.name}" already exists`);
      }
    }

    if (dto.name) group.name = dto.name;
    if (dto.description !== undefined) group.description = dto.description;

    await group.save();

    return this.transformToISmartWatchGroup(group);
  }

  /**
   * Soft delete group
   */
  async deleteGroup(groupId: string, companyCode: string): Promise<{ success: boolean }> {
    const group = await this.groupModel.findOne({
      where: {
        id: groupId,
        siteId: companyCode,
        isDeleted: false,
      },
    });

    if (!group) {
      throw new NotFoundException(`Group with id ${groupId} not found`);
    }

    group.isDeleted = true;
    await group.save();

    // Optionally delete all device associations
    await this.groupDeviceModel.destroy({
      where: { groupId },
    });

    return { success: true };
  }

  /**
   * Assign devices to group (replace existing assignments)
   */
  async assignDevicesToGroup(groupId: string, companyCode: string, deviceSns: string[]): Promise<{ success: boolean }> {
    const group = await this.groupModel.findOne({
      where: {
        id: groupId,
        siteId: companyCode,
        isDeleted: false,
      },
    });

    if (!group) {
      throw new NotFoundException(`Group with id ${groupId} not found`);
    }

    // Add prefix to device SNs
    const fullDeviceSns = deviceSns.map(sn => addDeviceSnPrefix(sn, 'SM'));

    // Verify all devices exist and belong to the company
    const devices = await this.deviceModel.findAll({
      where: {
        deviceSn: { [Op.in]: fullDeviceSns },
        siteId: companyCode,
      },
    });

    if (devices.length !== fullDeviceSns.length) {
      const foundSns = devices.map(d => d.deviceSn);
      const missingSns = fullDeviceSns.filter(sn => !foundSns.includes(sn));
      throw new BadRequestException(`Devices not found: ${missingSns.map(stripDeviceSnPrefix).join(', ')}`);
    }

    // Remove existing assignments
    await this.groupDeviceModel.destroy({
      where: { groupId },
    });

    // Create new assignments
    if (fullDeviceSns.length > 0) {
      await this.groupDeviceModel.bulkCreate(
        fullDeviceSns.map(deviceSn => ({
          groupId,
          deviceSn,
        })),
      );
    }

    return { success: true };
  }

  /**
   * Add devices to group (append, don't replace)
   */
  async addDevicesToGroup(groupId: string, companyCode: string, deviceSns: string[]): Promise<{ success: boolean }> {
    const group = await this.groupModel.findOne({
      where: {
        id: groupId,
        siteId: companyCode,
        isDeleted: false,
      },
    });

    if (!group) {
      throw new NotFoundException(`Group with id ${groupId} not found`);
    }

    // Add prefix
    const fullDeviceSns = deviceSns.map(sn => addDeviceSnPrefix(sn, 'SM'));

    // Verify devices exist
    const devices = await this.deviceModel.findAll({
      where: {
        deviceSn: { [Op.in]: fullDeviceSns },
        siteId: companyCode,
      },
    });

    if (devices.length !== fullDeviceSns.length) {
      const foundSns = devices.map(d => d.deviceSn);
      const missingSns = fullDeviceSns.filter(sn => !foundSns.includes(sn));
      throw new BadRequestException(`Devices not found: ${missingSns.map(stripDeviceSnPrefix).join(', ')}`);
    }

    // Get existing assignments
    const existing = await this.groupDeviceModel.findAll({
      where: { groupId },
      attributes: ['deviceSn'],
    });

    const existingDeviceSns = existing.map(e => e.deviceSn);

    // Only add devices that aren't already in the group
    const newDeviceSns = fullDeviceSns.filter(sn => !existingDeviceSns.includes(sn));

    if (newDeviceSns.length > 0) {
      await this.groupDeviceModel.bulkCreate(
        newDeviceSns.map(deviceSn => ({
          groupId,
          deviceSn,
        })),
      );
    }

    return { success: true };
  }

  /**
   * Remove devices from group
   */
  async removeDevicesFromGroup(groupId: string, companyCode: string, deviceSns: string[]): Promise<{ success: boolean }> {
    const group = await this.groupModel.findOne({
      where: {
        id: groupId,
        siteId: companyCode,
        isDeleted: false,
      },
    });

    if (!group) {
      throw new NotFoundException(`Group with id ${groupId} not found`);
    }

    // Add prefix
    const fullDeviceSns = deviceSns.map(sn => addDeviceSnPrefix(sn, 'SM'));

    await this.groupDeviceModel.destroy({
      where: {
        groupId,
        deviceSn: { [Op.in]: fullDeviceSns },
      },
    });

    return { success: true };
  }

  /**
   * Get groups for a device
   */
  async getDeviceGroups(deviceSn: string, companyCode: string): Promise<ISmartWatchGroup[]> {
    const fullDeviceSn = addDeviceSnPrefix(deviceSn, 'SM');

    const groupDevices = await this.groupDeviceModel.findAll({
      where: { deviceSn: fullDeviceSn },
      include: [
        {
          model: SmartMonitoringDeviceGroup,
          as: 'group',
          where: {
            siteId: companyCode,
            isDeleted: false,
          },
        },
      ],
    });

    return groupDevices.map(gd => this.transformToISmartWatchGroup(gd.group));
  }

  /**
   * Transform CMP model to ECMP UI format
   */
  private transformToISmartWatchGroup(group: SmartMonitoringDeviceGroup): ISmartWatchGroup {
    return {
      id: group.id,
      company_code: group.siteId,
      name: group.name,
      is_deleted: group.isDeleted,
      created_at: group.createdAt.toISOString(),
      updated_at: group.updatedAt.toISOString(),
      device_count: group.groupDevices?.length || 0,
    };
  }
}
