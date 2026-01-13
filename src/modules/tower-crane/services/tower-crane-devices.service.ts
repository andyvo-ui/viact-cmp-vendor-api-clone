import { Injectable, BadRequestException, Logger, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op, Sequelize } from 'sequelize';
import { TowerCraneDevice } from 'src/database/models/tower-crane-device.model';
import { TowerCraneMeasurement } from 'src/database/models/tower-crane-measurement.model';
import { PushTowerCraneDeviceDto } from '../dto/push.tower-crane-device.param.dto';
import { QueryTowerCraneDeviceDto } from '../dto/query.tower-crane-device.param.dto';
import { SitesService } from 'src/modules/sites/sites.service';

/**
 * Service for managing Tower Crane device data
 * Reuses the AI Monitoring device model and DTOs but scoped to Tower Crane endpoints.
 */
@Injectable()
export class TowerCraneDevicesService {
  private readonly logger = new Logger(TowerCraneDevicesService.name);

  constructor(
    @InjectModel(TowerCraneDevice)
    private readonly towerCraneDeviceModel: typeof TowerCraneDevice,
    @InjectModel(TowerCraneMeasurement)
    private readonly towerCraneMeasurementModel: typeof TowerCraneMeasurement,
    private readonly sitesService: SitesService,
  ) {}

  async upsertDevices(dtos: PushTowerCraneDeviceDto[]): Promise<TowerCraneDevice[]> {
    if (!Array.isArray(dtos) || dtos.length === 0) {
      throw new BadRequestException('Request body must be a non-empty array of devices');
    }

    const resolvedSites = await this.sitesService.batchResolveSiteIds(
      dtos.map((dto) => ({ siteId: dto.siteId, cicSiteId: dto.cicSiteId })),
    );

    // Prepare payloads for bulk upsert
    const payloads: Partial<TowerCraneDevice>[] = dtos.map((dto, index) => {
      return {
        siteId: resolvedSites[index].siteId,
        cicSiteId: resolvedSites[index].cicSiteId,
        deviceSn: dto.deviceSn,
        deviceName: dto.deviceName,
        machineId: dto.machineId,
        machineType: dto.machineType,
        pushTime: new Date(dto.pushTime),
        metadata: dto.metadata,
      };
    });

    try {
      // Use bulkCreate with updateOnDuplicate to upsert all devices in a single operation
      const devices = await this.towerCraneDeviceModel.bulkCreate(payloads, {
        updateOnDuplicate: [
          'deviceSn',
          'siteId',
          'cicSiteId',
          'deviceName',
          'machineId',
          'machineType',
          'pushTime',
          'metadata',
        ],
      });
      return devices;
    } catch (error: any) {
      this.logger.error(`Failed to bulk upsert Tower Crane devices: ${error?.message ?? error}`);
      throw new BadRequestException('Failed to upsert Tower Crane devices');
    }
  }

  /**
   * Find a single Tower Crane device by its deviceSn.
   */
  async findByDeviceSn(deviceSn: string): Promise<TowerCraneDevice | null> {
    return this.towerCraneDeviceModel.findOne({ where: { deviceSn } });
  }

  /**
   * Find multiple Tower Crane devices by their deviceSn.
   */
  async findManyByDeviceSn(deviceSn: string[]): Promise<TowerCraneDevice[]> {
    return this.towerCraneDeviceModel.findAll({ where: { deviceSn: deviceSn } });
  }

  /**
   * Validate that all deviceSns exist in the tower_crane_devices table
   */
  async validateDeviceSns(deviceSns: string[]): Promise<void> {
    const existingDevices = await this.findManyByDeviceSn(deviceSns);
    const existingDeviceSnSet = new Set(existingDevices.map((d) => d.deviceSn));
    const missingDeviceSns = deviceSns.filter((sn) => !existingDeviceSnSet.has(sn));

    if (missingDeviceSns.length > 0) {
      throw new BadRequestException(
        `Tower Crane device(s) with deviceSn(s) ${missingDeviceSns.join(', ')} do not exist`,
      );
    }
  }

  /**
   * Query devices with site-based filtering and pagination
   * Filters by user's siteId or cicSiteId
   */
  async findAll(
    query: QueryTowerCraneDeviceDto,
    userSiteId?: string,
    userCicSiteId?: number,
  ): Promise<{
    data: TowerCraneDevice[];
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

    if (filters.deviceSn) {
      where.deviceSn = filters.deviceSn;
    }

    if (filters.machineType) {
      where.machineType = filters.machineType;
    }

    if (filters.from || filters.to) {
      where.pushTime = {};
      if (filters.from) {
        where.pushTime[Op.gte] = new Date(filters.from);
      }
      if (filters.to) {
        where.pushTime[Op.lte] = new Date(filters.to);
      }
    }

    if (filters.keyword) {
      const keyword = filters.keyword.trim();
      if (keyword) {
        const escapedKeyword = keyword.replace(/%/g, '\\%').replace(/_/g, '\\_');
        const searchConditions: any[] = [
          { id: { [Op.like]: `%${escapedKeyword}%` } },
          { deviceName: { [Op.like]: `%${escapedKeyword}%` } },
          { deviceSn: { [Op.like]: `%${escapedKeyword}%` } },
          { machineId: { [Op.like]: `%${escapedKeyword}%` } },
          { machineType: { [Op.like]: `%${escapedKeyword}%` } },
        ];

        const numericKeyword = parseInt(keyword, 10);
        if (!isNaN(numericKeyword)) {
          searchConditions.push({ id: numericKeyword });
        }

        where[Op.or] = searchConditions;
      }
    }

    const allowedSortFields = ['createdAt', 'pushTime', 'deviceName'];
    const sortBy = filters.sortBy && allowedSortFields.includes(filters.sortBy) ? filters.sortBy : 'createdAt';
    const sortOrder = filters.sortOrder || 'DESC';

    const { rows: data, count: total } = await this.towerCraneDeviceModel.findAndCountAll({
      where,
      limit: pageSize,
      offset,
      order: [[sortBy, sortOrder]],
    });

    await this.attachLatestMeasurementsToDevices(data, userSiteId, userCicSiteId);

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
   * Attach latest measurements to devices
   */
  private async attachLatestMeasurementsToDevices(
    devices: TowerCraneDevice[],
    userSiteId?: string,
    userCicSiteId?: number,
  ): Promise<void> {
    const deviceSns = devices.map((device) => device.deviceSn);
    if (deviceSns.length === 0) {
      return;
    }

    const measurementWhere: any = {
      deviceSn: {
        [Op.in]: deviceSns,
      },
    };

    if (userCicSiteId) {
      measurementWhere.cicSiteId = userCicSiteId;
    } else if (userSiteId) {
      const site = await this.sitesService.findOne(userSiteId);
      if (site?.cicSiteId) {
        measurementWhere.cicSiteId = site.cicSiteId;
      }
    }

    const measurements = await this.towerCraneMeasurementModel.findAll({
      where: measurementWhere,
      attributes: [
        'id',
        'cicSiteId',
        'deviceSn',
        'pushTime',
        'observedAt',
        'measurementType',
        'dataType',
        'value',
        'unit',
        'metadata',
      ],
      order: [['pushTime', 'DESC']],
    });

    const latestMeasurementsByDeviceSn: Record<string, any[]> = {};
    const seenMeasurementKeys = new Set<string>();

    measurements.forEach((measurement) => {
      const deviceSn = measurement.deviceSn;
      const measurementType = measurement.measurementType;
      const key = `${deviceSn}|${measurementType}`;
      if (seenMeasurementKeys.has(key)) {
        return;
      }
      seenMeasurementKeys.add(key);

      if (!latestMeasurementsByDeviceSn[deviceSn]) {
        latestMeasurementsByDeviceSn[deviceSn] = [];
      }

      latestMeasurementsByDeviceSn[deviceSn].push({
        measurementType: measurement.measurementType,
        dataType: measurement.dataType,
        value: measurement.value,
        unit: measurement.unit,
        pushTime: measurement.pushTime,
        observedAt: measurement.observedAt,
        metadata: measurement.metadata,
      });
    });

    devices.forEach((device) => {
      const measurementsForDevice = latestMeasurementsByDeviceSn[device.deviceSn] || [];
      (device as any).setDataValue('measurements', measurementsForDevice);
    });
  }

  /**
   * Find a single device by ID with site-based filtering
   */
  async findOne(
    id: number,
    userSiteId?: string,
    userCicSiteId?: number,
  ): Promise<TowerCraneDevice> {
    const where: any = { id };

    if (userSiteId) {
      where.siteId = userSiteId;
    } else if (userCicSiteId) {
      where.cicSiteId = userCicSiteId;
    } else {
      throw new BadRequestException('User must have siteId or cicSiteId');
    }

    const device = await this.towerCraneDeviceModel.findOne({ where });

    if (!device) {
      throw new NotFoundException(`Device with id ${id} not found`);
    }

    return device;
  }

  /**
   * Get all distinct machine types from tower crane devices
   * Returns unique machineType values that exist in the database
   */
  async findAllMachineTypes(
    userSiteId?: string,
    userCicSiteId?: number,
  ): Promise<string[]> {
    const where: any = {};

    if (userSiteId) {
      where.siteId = userSiteId;
    } else if (userCicSiteId) {
      where.cicSiteId = userCicSiteId;
    } else {
      throw new BadRequestException('User must have siteId or cicSiteId');
    }

    const results = await this.towerCraneDeviceModel.findAll({
      where,
      attributes: [
        [Sequelize.fn('DISTINCT', Sequelize.col('machineType')), 'machineType'],
      ],
      raw: true,
    });

    const machineTypes = results
      .map((result: any) => result.machineType)
      .filter((type: string | null | undefined) => type != null && type !== '')
      .sort();

    return machineTypes;
  }
}
