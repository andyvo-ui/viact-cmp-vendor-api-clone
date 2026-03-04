import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { SmartMonitoringDevice } from 'src/database/models/smart-monitoring-device.model';
import { DeviceLatestMeasurement } from 'src/database/models/device-latest-measurement.model';
import { SitesService } from 'src/modules/sites/sites.service';
import { UpsertDeviceDto } from '../dto/upsert.device.param.dto';
import { QueryDeviceDto } from '../dto/list.device.param.dto';
import { QuerySmartMonitoringDeviceDto } from '../dto/query.smart-monitoring-device.param.dto';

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
    @InjectModel(DeviceLatestMeasurement)
    private deviceLatestMeasurementModel: typeof DeviceLatestMeasurement,
    private sitesService: SitesService,
  ) { }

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
    const resolvedSites = await this.sitesService.batchResolveSiteIds(
      upsertDtos.map((dto) => ({ siteId: dto.siteId, cicSiteId: dto.cicSiteId })),
    );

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
   * Find multiple Smart Monitoring devices by their deviceSn.
   * This is used by cross-module aggregations such as CMP 3D map devices API.
   */
  async findManyByDeviceSn(deviceSnList: string[]): Promise<SmartMonitoringDevice[]> {
    if (!Array.isArray(deviceSnList) || deviceSnList.length === 0) {
      return [];
    }

    return this.smartMonitoringDeviceModel.findAll({
      where: { deviceSn: deviceSnList },
    });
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
   * Find multiple devices by their deviceSn values.
   */
  async findManyByDeviceSn(deviceSns: string[]): Promise<SmartMonitoringDevice[]> {
    if (!Array.isArray(deviceSns) || deviceSns.length === 0) {
      return [];
    }
    return this.smartMonitoringDeviceModel.findAll({
      where: { deviceSn: deviceSns },
    });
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

  /**
   * Query devices with site-based filtering, pagination, search, onlineStatus filtering, and sorting
   * Filters by user's siteId or cicSiteId
   */
  async findAllCmp(
    query: QuerySmartMonitoringDeviceDto,
    userSiteId?: string,
    userCicSiteId?: number,
  ): Promise<{
    data: SmartMonitoringDevice[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  }> {
    const { page = 1, pageSize = 20, ...filters } = query;
    const offset = (page - 1) * pageSize;

    const where: any = {};

    if (userSiteId) {
      where.siteId = userSiteId;
    } else if (userCicSiteId) {
      where.cicSiteId = userCicSiteId;
    } else {
      throw new BadRequestException('User must have siteId or cicSiteId');
    }

    if (filters.keyword) {
      const keyword = filters.keyword.trim();
      if (keyword) {
        where[Op.or] = [
          { deviceName: { [Op.like]: `%${keyword}%` } },
          { deviceSn: { [Op.like]: `%${keyword}%` } },
        ];
      }
    }

    const order: any[] = [];
    if (filters.sortBy) {
      const validSortFields = ['createdAt', 'pushTime', 'deviceName'];
      if (validSortFields.includes(filters.sortBy)) {
        const sortOrder = filters.sortOrder || 'DESC';
        order.push([filters.sortBy, sortOrder]);
      }
    }
    if (order.length === 0) {
      order.push(['createdAt', 'DESC']);
    }

    const includeOptions: any[] = [
      {
        model: DeviceLatestMeasurement,
        as: 'latestMeasurements',
        attributes: [
          'measurementType',
          'dataType',
          'value',
          'unit',
          'pushTime',
          'observedAt',
          'metadata',
        ],
      },
      {
        model: DeviceLatestMeasurement,
        as: 'deviceStatus',
        required: filters.onlineStatus == 'true' ? true : false,
        where: {
          measurementType: 'onlineStatus',
          value: filters.onlineStatus == 'true' ? 'true' : { [Op.not]: ['true'] },
        },
        attributes: ['measurementType', 'value'],
      },
    ];

    const { rows: data, count: total } = await this.smartMonitoringDeviceModel.findAndCountAll({
      where: {
        ...where,
      },
      limit: pageSize,
      offset,
      order,
      include: includeOptions,
      distinct: true,
    });

    const totalPages = Math.ceil(total / pageSize);

    return {
      data,
      total,
      page,
      pageSize,
      totalPages,
    };
  }

  /**
   * Find a single device by ID with site-based filtering
   */
  async findOneCmp(
    id: number,
    userSiteId?: string,
    userCicSiteId?: number,
  ): Promise<SmartMonitoringDevice> {
    const where: any = { id };

    if (userSiteId) {
      where.siteId = userSiteId;
    } else if (userCicSiteId) {
      where.cicSiteId = userCicSiteId;
    } else {
      throw new BadRequestException('User must have siteId or cicSiteId');
    }

    const device = await this.smartMonitoringDeviceModel.findOne({ where });

    if (!device) {
      throw new NotFoundException(`Device with id ${id} not found`);
    }

    return device;
  }

  /**
   * Find a single device by deviceSn with site-based filtering and latest measurements
   */
  async findByDeviceSnCmp(
    deviceSn: string,
    userSiteId?: string,
    userCicSiteId?: number,
  ): Promise<SmartMonitoringDevice> {
    const where: any = { deviceSn };

    if (userSiteId) {
      where.siteId = userSiteId;
    } else if (userCicSiteId) {
      where.cicSiteId = userCicSiteId;
    } else {
      throw new BadRequestException('User must have siteId or cicSiteId');
    }

    const device = await this.smartMonitoringDeviceModel.findOne({
      where,
      include: [
        {
          model: DeviceLatestMeasurement,
          as: 'latestMeasurements',
          attributes: [
            'measurementType',
            'dataType',
            'value',
            'unit',
            'pushTime',
            'observedAt',
            'metadata',
          ],
        },
      ],
    });

    if (!device) {
      throw new NotFoundException(`Device with deviceSn '${deviceSn}' not found`);
    }

    return device;
  }
}
