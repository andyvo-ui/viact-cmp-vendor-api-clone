import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { SmartMonitoringDevice } from '../../database/models/smart-monitoring-device.model';
import { OrganizationsService } from '../../organizations/organizations.service';
import { UpsertDeviceDto } from '../dto/upsert-device.dto';
import { QueryDeviceDto } from '../dto/query-device.dto';

/**
 * Service for managing Smart Monitoring Device data
 * CIC 14.1HW-SW-001 Push devices data
 */
@Injectable()
export class SmartMonitoringDevicesService {
  constructor(
    @InjectModel(SmartMonitoringDevice)
    private smartMonitoringDeviceModel: typeof SmartMonitoringDevice,
    private organizationsService: OrganizationsService,
  ) {}

  /**
   * Upsert (insert or update) a smart monitoring device
   * If device with deviceSn exists, update it; otherwise, create new
   */
  async upsert(upsertDto: UpsertDeviceDto): Promise<SmartMonitoringDevice> {
    // Parse pushTime to Date
    const pushTime = new Date(upsertDto.pushTime);
    if (isNaN(pushTime.getTime())) {
      throw new BadRequestException('Invalid pushTime format. Must be ISO 8601 format');
    }

    // Check if device already exists
    const existingDevice = await this.smartMonitoringDeviceModel.findOne({
      where: { deviceSn: upsertDto.deviceSn },
    });

    if (existingDevice) {
      // Update existing device
      await existingDevice.update({
        siteId: upsertDto.siteId,
        cicSiteId: upsertDto.cicSiteId,
        deviceName: upsertDto.deviceName,
        pushTime,
        context: upsertDto.context,
      });
      return existingDevice;
    } else {
      // Create new device
      const device = await this.smartMonitoringDeviceModel.create({
        siteId: upsertDto.siteId,
        cicSiteId: upsertDto.cicSiteId,
        deviceSn: upsertDto.deviceSn,
        deviceName: upsertDto.deviceName,
        pushTime,
        context: upsertDto.context,
      });
      return device;
    }
  }

  /**
   * Batch upsert (insert or update) smart monitoring devices
   * Validates all siteIds and cicSiteIds exist before processing
   * Processes multiple devices sequentially
   */
  async upsertBatch(upsertDtos: UpsertDeviceDto[]): Promise<SmartMonitoringDevice[]> {
    // Collect all unique siteIds from the batch
    const uniqueSiteIds = [...new Set(upsertDtos.map(dto => dto.siteId))];

    // Collect all unique cicSiteIds from the batch (filter out undefined/null)
    const uniqueCicSiteIds = [
      ...new Set(upsertDtos.map(dto => dto.cicSiteId).filter((id): id is number => id !== undefined && id !== null)),
    ];

    // Validate all siteIds exist in the database (reusing OrganizationsService)
    await this.validateSiteIds(uniqueSiteIds);

    // Validate all cicSiteIds exist in the database if provided (reusing OrganizationsService)
    if (uniqueCicSiteIds.length > 0) {
      await this.validateCicSiteIds(uniqueCicSiteIds);
    }

    // Process each device in the batch
    const results: SmartMonitoringDevice[] = [];
    for (const dto of upsertDtos) {
      const device = await this.upsert(dto);
      results.push(device);
    }

    return results;
  }

  /**
   * Validate that all siteIds exist in the organizations table
   * Reuses OrganizationsService.findOne() for validation
   */
  private async validateSiteIds(siteIds: string[]): Promise<void> {
    const invalidSiteIds: string[] = [];

    // Check each siteId
    for (const siteId of siteIds) {
      try {
        // Reuse OrganizationsService.findOne() to check if siteId exists
        await this.organizationsService.findOne(siteId);
      } catch (error) {
        if (error instanceof NotFoundException) {
          invalidSiteIds.push(siteId);
        } else {
          // Re-throw if it's not a NotFoundException
          throw error;
        }
      }
    }

    // If any siteIds are invalid, throw a BadRequestException with all invalid IDs
    if (invalidSiteIds.length > 0) {
      throw new BadRequestException(
        `Invalid siteId(s): ${invalidSiteIds.join(', ')}. Please ensure all siteIds exist in the organizations table.`,
      );
    }
  }

  /**
   * Validate that all cicSiteIds exist in the organizations table
   * Reuses OrganizationsService.findByCicSiteId() for validation
   */
  private async validateCicSiteIds(cicSiteIds: number[]): Promise<void> {
    const invalidCicSiteIds: number[] = [];

    // Check each cicSiteId
    for (const cicSiteId of cicSiteIds) {
      try {
        // Reuse OrganizationsService.findByCicSiteId() to check if cicSiteId exists
        await this.organizationsService.findByCicSiteId(cicSiteId);
      } catch (error) {
        if (error instanceof NotFoundException) {
          invalidCicSiteIds.push(cicSiteId);
        } else {
          // Re-throw if it's not a NotFoundException
          throw error;
        }
      }
    }

    // If any cicSiteIds are invalid, throw a BadRequestException with all invalid IDs
    if (invalidCicSiteIds.length > 0) {
      throw new BadRequestException(
        `Invalid cicSiteId(s): ${invalidCicSiteIds.join(', ')}. Please ensure all cicSiteIds exist in the organizations table.`,
      );
    }
  }

  /**
   * Query devices with filtering and pagination
   */
  async findAll(query: QueryDeviceDto): Promise<{
    data: SmartMonitoringDevice[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const { page = 1, limit = 10, ...filters } = query;
    const offset = (page - 1) * limit;

    // Build where clause
    const where: any = {};

    if (filters.siteId) {
      where.siteId = filters.siteId;
    }

    if (filters.cicSiteId !== undefined) {
      where.cicSiteId = filters.cicSiteId;
    }

    if (filters.deviceSn) {
      where.deviceSn = filters.deviceSn;
    }

    if (filters.searchName) {
      where.deviceName = { [Op.like]: `%${filters.searchName}%` };
    }

    // Query options
    const queryOptions: any = {
      where,
      limit,
      offset,
      order: [
        ['pushTime', 'DESC'],
        ['id', 'DESC'],
      ],
    };

    const { rows: data, count: total } = await this.smartMonitoringDeviceModel.findAndCountAll(queryOptions);

    const totalPages = Math.ceil(total / limit);

    return {
      data,
      total,
      page,
      limit,
      totalPages,
    };
  }

  /**
   * Find device by ID
   */
  async findOne(id: number): Promise<SmartMonitoringDevice> {
    const device = await this.smartMonitoringDeviceModel.findByPk(id);

    if (!device) {
      throw new NotFoundException(`Smart Monitoring Device with ID '${id}' not found`);
    }

    return device;
  }

  /**
   * Find device by deviceSn
   */
  async findByDeviceSn(deviceSn: string): Promise<SmartMonitoringDevice> {
    const device = await this.smartMonitoringDeviceModel.findOne({
      where: { deviceSn },
    });

    if (!device) {
      throw new NotFoundException(`Smart Monitoring Device with deviceSn '${deviceSn}' not found`);
    }

    return device;
  }
}

