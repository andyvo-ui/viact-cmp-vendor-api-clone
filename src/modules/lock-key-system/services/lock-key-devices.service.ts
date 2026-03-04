import { Injectable, BadRequestException, Logger, Inject, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { LockKeyDevice } from 'src/database/models/lock-key-device.model';
import { DeviceLatestMeasurement } from 'src/database/models/device-latest-measurement.model';
import { SitesService } from '../../sites/sites.service';
import { UpsertDeviceDto } from '../dto/upsert.device.param.dto';
import { LocationType } from '../enums/location-type.enum';
import { QueryLockKeyDeviceDto } from '../dto/query.lock-key-device.param.dto';
import { CATEGORY_4S_IOT_DEVICE } from 'src/common/constants/category4s.constant';

/**
 * Service for managing Lock & Key device data
 * 19.1HW-ELK-001 Push devices data
 */
@Injectable()
export class LockKeyDevicesService {
  private readonly logger = new Logger(LockKeyDevicesService.name);

  constructor(
    @InjectModel(LockKeyDevice)
    private readonly deviceModel: typeof LockKeyDevice,
    @InjectModel(DeviceLatestMeasurement)
    private readonly deviceLatestMeasurementModel: typeof DeviceLatestMeasurement,
    private readonly sitesService: SitesService,
  ) {}

  /**
   * Validate location metadata based on locationType
   * - If metadata is provided and locationType is 1 (GPS): longitude and latitude are required
   * - If metadata is provided and locationType is 2 (Floor Plan): planX and planY are required
   * - If metadata is not provided, the device is still accepted (location is optional)
   */
  private validateLocationMetadata(dto: UpsertDeviceDto): void {
    const { locationType, metadata, deviceSn } = dto;

    if (!metadata) {
      return;
    }

    if (locationType === LocationType.GPS) {
      if (metadata.longitude === undefined || metadata.longitude === null) {
        throw new BadRequestException(
          `Device ${deviceSn}: longitude is required when locationType is 1 (GPS positioning)`,
        );
      }
      if (metadata.latitude === undefined || metadata.latitude === null) {
        throw new BadRequestException(
          `Device ${deviceSn}: latitude is required when locationType is 1 (GPS positioning)`,
        );
      }
    }

    if (locationType === LocationType.FLOOR_PLAN) {
      if (!metadata.planX) {
        throw new BadRequestException(
          `Device ${deviceSn}: planX is required when locationType is 2 (Floor plan positioning)`,
        );
      }
      if (!metadata.planY) {
        throw new BadRequestException(
          `Device ${deviceSn}: planY is required when locationType is 2 (Floor plan positioning)`,
        );
      }
    }
  }

  /**
   * Batch upsert Lock & Key devices using bulkInsert for better performance
   * Uses batch resolveOrganizationIds to minimize database queries
   */
  async upsertDevices(dtos: UpsertDeviceDto[]): Promise<void> {
    if (!Array.isArray(dtos) || dtos.length === 0) {
      throw new BadRequestException('Request body must be a non-empty array of devices');
    }

    dtos.forEach((dto) => this.validateLocationMetadata(dto));

    const resolvedSites = await this.sitesService.batchResolveSiteIds(
      dtos.map((dto) => ({ siteId: dto.siteId, cicSiteId: dto.cicSiteId })),
    );

    const resolvedDtos = dtos.map((dto, index) => {
      return {
        siteId: resolvedSites[index].siteId,
        cicSiteId: resolvedSites[index].cicSiteId,
        deviceSn: dto.deviceSn,
        deviceName: dto.deviceName,
        lockType: dto.lockType,
        blnState: dto.blnState,
        locationType: dto.locationType,
        metadata: dto.metadata,
      };
    });

    await this.deviceModel.bulkCreate(resolvedDtos, {
      updateOnDuplicate: [
        'siteId',
        'cicSiteId',
        'deviceName',
        'lockType',
        'blnState',
        'locationType',
        'metadata',
      ],
    });
  }

  /**
   * Find a single Lock & Key device by its deviceSn.
   */
  async findByDeviceSn(deviceSn: string): Promise<LockKeyDevice | null> {
    return this.deviceModel.findOne({ where: { deviceSn } });
  }

  /**
   * Find multiple Lock & Key devices by their deviceSn.
   * @param options.fields - When provided, only these attributes are selected (e.g. ['deviceSn'] for duplicate checks).
   */
  async findManyByDeviceSn(
    deviceSn: string[],
    options?: { fields?: string[] },
  ): Promise<LockKeyDevice[]> {
    const attributes = options?.fields?.length ? options.fields : undefined;
    return this.deviceModel.findAll({
      where: { deviceSn: deviceSn },
      ...(attributes && { attributes }),
    });
  }

  /**
   * Validate that all deviceSns exist in the lock_key_devices table
   */
  async validateDeviceSns(deviceSns: string[]): Promise<void> {
    const existingDevices = await this.findManyByDeviceSn(deviceSns);
    const existingDeviceSnSet = new Set(existingDevices.map((d) => d.deviceSn));
    const missingDeviceSns = deviceSns.filter((sn) => !existingDeviceSnSet.has(sn));

    if (missingDeviceSns.length > 0) {
      throw new BadRequestException(
        `Lock & Key device(s) with deviceSn(s) ${missingDeviceSns.join(', ')} do not exist`,
      );
    }
  }

  /**
   * Query devices with site-based filtering, pagination, search, lockType filtering, locationType filtering, and sorting
   * Filters by user's siteId or cicSiteId
   * Includes latestMeasurements from DeviceLatestMeasurement
   */
  async findAllCmp(
    query: QueryLockKeyDeviceDto,
    userSiteId?: string,
    userCicSiteId?: number,
  ): Promise<{
    data: LockKeyDevice[];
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

    if (filters.lockType !== undefined) {
      where.lockType = filters.lockType;
    }

    if (filters.locationType !== undefined) {
      where.locationType = filters.locationType;
    }

    if (filters.blnState !== undefined) {
      where.blnState = filters.blnState;
    }

    const order: any[] = [];
    if (filters.sortBy) {
      const validSortFields = ['createdAt', 'deviceName'];
      if (validSortFields.includes(filters.sortBy)) {
        const sortOrder = filters.sortOrder || 'DESC';
        order.push([filters.sortBy, sortOrder]);
      }
    }
    if (order.length === 0) {
      order.push(['createdAt', 'DESC']);
    }

    const latestMeasurementWhere: any = {
      category4S: CATEGORY_4S_IOT_DEVICE.LOCK_KEY,
    };

    if (userSiteId) {
      latestMeasurementWhere.siteId = userSiteId;
    } else if (userCicSiteId) {
      latestMeasurementWhere.cicSiteId = userCicSiteId;
    }

    const includeOptions: any[] = [
      {
        model: DeviceLatestMeasurement,
        as: 'latestMeasurements',
        required: false,
        where: latestMeasurementWhere,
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
    ];

    const { rows: data, count: total } = await this.deviceModel.findAndCountAll({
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
   * Find a single device by ID with site-based filtering and latest measurements
   */
  async findOneCmp(
    id: number,
    userSiteId?: string,
    userCicSiteId?: number,
  ): Promise<LockKeyDevice> {
    const where: any = { id };

    if (userSiteId) {
      where.siteId = userSiteId;
    } else if (userCicSiteId) {
      where.cicSiteId = userCicSiteId;
    } else {
      throw new BadRequestException('User must have siteId or cicSiteId');
    }

    const latestMeasurementWhere: any = {
      category4S: CATEGORY_4S_IOT_DEVICE.LOCK_KEY,
    };

    if (userSiteId) {
      latestMeasurementWhere.siteId = userSiteId;
    } else if (userCicSiteId) {
      latestMeasurementWhere.cicSiteId = userCicSiteId;
    }

    const device = await this.deviceModel.findOne({
      where,
      include: [
        {
          model: DeviceLatestMeasurement,
          as: 'latestMeasurements',
          required: false,
          where: latestMeasurementWhere,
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
  ): Promise<LockKeyDevice> {
    const where: any = { deviceSn };

    if (userSiteId) {
      where.siteId = userSiteId;
    } else if (userCicSiteId) {
      where.cicSiteId = userCicSiteId;
    } else {
      throw new BadRequestException('User must have siteId or cicSiteId');
    }

    const latestMeasurementWhere: any = {
      category4S: CATEGORY_4S_IOT_DEVICE.LOCK_KEY,
    };

    if (userSiteId) {
      latestMeasurementWhere.siteId = userSiteId;
    } else if (userCicSiteId) {
      latestMeasurementWhere.cicSiteId = userCicSiteId;
    }

    const device = await this.deviceModel.findOne({
      where,
      include: [
        {
          model: DeviceLatestMeasurement,
          as: 'latestMeasurements',
          required: false,
          where: latestMeasurementWhere,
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
