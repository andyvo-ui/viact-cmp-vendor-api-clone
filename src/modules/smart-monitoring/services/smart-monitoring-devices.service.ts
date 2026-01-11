import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { SmartMonitoringDevice } from 'src/database/models/smart-monitoring-device.model';
import { OrganizationsService } from '../../organizations/organizations.service';
import { SitesService } from 'src/modules/sites/sites.service';
import { UpsertDeviceDto } from '../dto/upsert.device.param.dto';
import { QueryDeviceDto } from '../dto/list.device.param.dto';
import { IMessageBroker } from 'src/common/interfaces/message-broker.interface';
/**
 * Service for managing Smart Monitoring Device data
 * CIC 14.1HW-SW-001 Push devices data
 */
@Injectable()
export class SmartMonitoringDevicesService {
  private readonly logger = new Logger(SmartMonitoringDevicesService.name);

  constructor(
    @InjectModel(SmartMonitoringDevice)
    private smartMonitoringDeviceModel: typeof SmartMonitoringDevice,
    private organizationsService: OrganizationsService,
    private sitesService: SitesService,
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
        metadata: upsertDto.metadata,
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
        metadata: upsertDto.metadata,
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
    const uniqueSiteIds = [...new Set(upsertDtos.map((dto) => dto.siteId))];

    // Collect all unique cicSiteIds from the batch (filter out undefined/null)
    const uniqueCicSiteIds = [
      ...new Set(
        upsertDtos
          .map((dto) => dto.cicSiteId)
          .filter((id): id is number => id !== undefined && id !== null),
      ),
    ];

    // Validate all siteIds exist in the database (reusing OrganizationsService)
    await this.sitesService.validateSiteIds(uniqueSiteIds);

    // Validate all cicSiteIds exist in the database if provided (reusing SitesService)
    if (uniqueCicSiteIds.length > 0) {
      await this.sitesService.validateCicSiteIds(uniqueCicSiteIds);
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

    const { rows: data, count: total } =
      await this.smartMonitoringDeviceModel.findAndCountAll(queryOptions);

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
