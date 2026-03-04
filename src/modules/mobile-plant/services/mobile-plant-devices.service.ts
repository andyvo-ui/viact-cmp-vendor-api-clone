import { Injectable, BadRequestException, Logger, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op, Sequelize } from 'sequelize';

import { MobilePlantDevice } from 'src/database/models/mobile-plant-device.model';
import { DeviceLatestMeasurement } from 'src/database/models/device-latest-measurement.model';
import { SitesService } from 'src/modules/sites/sites.service';
import { PushMobilePlantDeviceDto } from '../dto/push.mobile-plant-device.param.dto';
import { QueryMobilePlantDeviceDto } from '../dto/query.mobile-plant-device.param.dto';
import { CATEGORY_4S_IOT_DEVICE } from 'src/common/constants/category4s.constant';

/**
 * Service for managing Mobile Plant device data
 * Reuses the AI Monitoring device model and DTOs but scoped to Mobile Plant endpoints.
 */
@Injectable()
export class MobilePlantDevicesService {
  private readonly logger = new Logger(MobilePlantDevicesService.name);

  constructor(
    @InjectModel(MobilePlantDevice)
    private readonly mobilePlantDeviceModel: typeof MobilePlantDevice,
    private readonly sitesService: SitesService,
  ) {}

  async upsertDevices(dtos: PushMobilePlantDeviceDto[]): Promise<MobilePlantDevice[]> {
    if (!Array.isArray(dtos) || dtos.length === 0) {
      throw new BadRequestException('Request body must be a non-empty array of devices');
    }

    const resolvedSites = await this.sitesService.batchResolveSiteIds(
      dtos.map((dto) => ({ siteId: dto.siteId, cicSiteId: dto.cicSiteId })),
    );

    // Prepare payloads for bulk upsert
    const payloads: Partial<MobilePlantDevice>[] = dtos.map((dto, index) => {
      const pushTime = new Date(dto.pushTime);
      if (isNaN(pushTime.getTime())) {
        throw new BadRequestException('Invalid pushTime format. Must be ISO 8601');
      }

      return {
        siteId: resolvedSites[index].siteId,
        cicSiteId: resolvedSites[index].cicSiteId,
        deviceSn: dto.deviceSn,
        deviceName: dto.deviceName,
        machineId: dto.machineId,
        machineType: dto.machineType,
        pushTime,
        metadata: dto.metadata,
      };
    });

    try {
      // Use bulkCreate with updateOnDuplicate to upsert all devices in a single operation
      const devices = await this.mobilePlantDeviceModel.bulkCreate(payloads, {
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
      this.logger.error(`Failed to bulk upsert Mobile Plant devices: ${error?.message ?? error}`);
      throw new BadRequestException('Failed to upsert Mobile Plant devices');
    }
  }

  /**
   * Find a single Mobile Plant device by its deviceSn.
   */
  async findByDeviceSn(deviceSn: string): Promise<MobilePlantDevice | null> {
    return this.mobilePlantDeviceModel.findOne({ where: { deviceSn } });
  }

  /**
   * Find multiple Mobile Plant devices by their deviceSn.
   * @param options.fields - When provided, only these attributes are selected (e.g. ['deviceSn'] for duplicate checks).
   */
  async findManyByDeviceSn(
    deviceSn: string[],
    options?: { fields?: string[] },
  ): Promise<MobilePlantDevice[]> {
    const attributes = options?.fields?.length ? options.fields : undefined;
    return this.mobilePlantDeviceModel.findAll({
      where: { deviceSn: deviceSn },
      ...(attributes && { attributes }),
    });
  }

  /**
   * Find multiple Mobile Plant devices by their machineId.
   */
  async findManyByMachineId(machineIds: string[]): Promise<MobilePlantDevice[]> {
    if (!Array.isArray(machineIds) || machineIds.length === 0) {
      return [];
    }
    return this.mobilePlantDeviceModel.findAll({ where: { machineId: machineIds } });
  }

  /**
   * Validate that all deviceSns exist in the mobile_plant_devices table
   */
  async validateDeviceSns(deviceSns: string[]): Promise<void> {
    const existingDevices = await this.findManyByDeviceSn(deviceSns);
    const existingDeviceSnSet = new Set(existingDevices.map((d) => d.deviceSn));
    const missingDeviceSns = deviceSns.filter((sn) => !existingDeviceSnSet.has(sn));

    if (missingDeviceSns.length > 0) {
      throw new BadRequestException(
        `Mobile Plant device(s) with deviceSn(s) ${missingDeviceSns.join(', ')} do not exist`,
      );
    }
  }

  /**
   * Query devices with site-based filtering and pagination
   * Filters by user's siteId or cicSiteId
   */
  async findAll(
    query: QueryMobilePlantDeviceDto,
    userSiteId?: string,
    userCicSiteId?: number,
  ): Promise<{
    data: MobilePlantDevice[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  }> {
    const { page = 1, pageSize = 20, from, to, keyword, sortBy, sortOrder, ...filters } = query;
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

    if (filters.machineId) {
      where.machineId = filters.machineId;
    }

    if (filters.machineType !== undefined) {
      where.machineType = filters.machineType;
    }

    if (from || to) {
      where.pushTime = {};
      if (from) {
        where.pushTime[Op.gte] = new Date(from);
      }
      if (to) {
        where.pushTime[Op.lte] = new Date(to);
      }
    }

    if (keyword) {
      const escapedKeyword = keyword.replace(/%/g, '\\%').replace(/_/g, '\\_');
      const keywordLike = `%${escapedKeyword}%`;
      const searchConditions: any[] = [
        { deviceName: { [Op.like]: keywordLike } },
        { deviceSn: { [Op.like]: keywordLike } },
        { machineId: { [Op.like]: keywordLike } },
        { machineType: { [Op.like]: keywordLike } },
      ];

      // If the keyword is a number, also search by ID
      if (!isNaN(Number(keyword))) {
        searchConditions.push({ id: Number(keyword) });
      }
      where[Op.or] = searchConditions;
    }

    const allowedSortFields = ['createdAt', 'pushTime', 'deviceName'];
    const finalSortBy = sortBy && allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';
    const finalSortOrder = sortOrder || 'DESC';

    const measurementIncludeWhere: any = {
      category4S: CATEGORY_4S_IOT_DEVICE.MOBILE_PLANT_OPERATION,
    };

    if (userSiteId) {
      measurementIncludeWhere.siteId = userSiteId;
    } else if (userCicSiteId) {
      measurementIncludeWhere.cicSiteId = userCicSiteId;
    }

    const { rows: data, count: total } = await this.mobilePlantDeviceModel.findAndCountAll({
      where,
      limit: pageSize,
      offset,
      order: [[finalSortBy, finalSortOrder]],
      include: [
        {
          model: DeviceLatestMeasurement,
          as: 'latestMeasurements',
          where: measurementIncludeWhere,
          required: false,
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
  async findOne(
    id: number,
    userSiteId?: string,
    userCicSiteId?: number,
  ): Promise<MobilePlantDevice> {
    const where: any = { id };

    if (userSiteId) {
      where.siteId = userSiteId;
    } else if (userCicSiteId) {
      where.cicSiteId = userCicSiteId;
    } else {
      throw new BadRequestException('User must have siteId or cicSiteId');
    }

    const device = await this.mobilePlantDeviceModel.findOne({ where });

    if (!device) {
      throw new NotFoundException(`Device with id ${id} not found`);
    }

    return device;
  }

  /**
   * Get all distinct machine types from mobile plant devices
   * Returns unique machineType values that exist in the database
   */
  async findAllMachineTypes(userSiteId?: string, userCicSiteId?: number): Promise<string[]> {
    const where: any = {};

    if (userSiteId) {
      where.siteId = userSiteId;
    } else if (userCicSiteId) {
      where.cicSiteId = userCicSiteId;
    } else {
      throw new BadRequestException('User must have siteId or cicSiteId');
    }

    const results = await this.mobilePlantDeviceModel.findAll({
      where,
      attributes: [[Sequelize.fn('DISTINCT', Sequelize.col('machineType')), 'machineType']],
      raw: true,
    });

    const machineTypes = results
      .map((result: any) => result.machineType)
      .filter((type: string | null | undefined) => type != null && type !== '')
      .sort();

    return machineTypes;
  }
}
