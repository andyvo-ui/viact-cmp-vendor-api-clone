import { Injectable, BadRequestException, Logger, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op, literal } from 'sequelize';
import { ConfinedSpaceDevice } from 'src/database/models/confined-space-device.model';
import { DeviceLatestMeasurement } from 'src/database/models/device-latest-measurement.model';
import { SitesService } from '../../sites/sites.service';
import { UpsertConfinedSpaceDeviceDto } from '../dto/upsert.device.param.dto';
import { QueryConfinedSpaceDeviceDto } from '../dto/query.confined-space-device.param.dto';
import { CATEGORY_4S } from 'src/common/constants/category4s.constant';

/**
 * Service for managing Confined Space device data
 * 18.1HW-GD-001 Push devices data
 */
@Injectable()
export class ConfinedSpaceDevicesService {
  private readonly logger = new Logger(ConfinedSpaceDevicesService.name);

  constructor(
    @InjectModel(ConfinedSpaceDevice)
    private readonly deviceModel: typeof ConfinedSpaceDevice,
    @InjectModel(DeviceLatestMeasurement)
    private readonly deviceLatestMeasurementModel: typeof DeviceLatestMeasurement,
    private readonly sitesService: SitesService,
  ) { }

  /**
   * Batch upsert Confined Space devices using bulkInsert for better performance
   * Uses batch resolveOrganizationIds to minimize database queries
   */
  async upsertDevices(dtos: UpsertConfinedSpaceDeviceDto[]): Promise<void> {
    if (!Array.isArray(dtos) || dtos.length === 0) {
      throw new BadRequestException('Request body must be a non-empty array of devices');
    }

    const resolvedSites = await this.sitesService.batchResolveSiteIds(
      dtos.map((dto) => ({ siteId: dto.siteId, cicSiteId: dto.cicSiteId })),
    );

    const resolvedDtos = dtos.map((dto, index) => {
      return {
        siteId: resolvedSites[index].siteId,
        cicSiteId: resolvedSites[index].cicSiteId,
        deviceSn: dto.deviceSn,
        deviceName: dto.deviceName,
        spaceName: dto.spaceName,
        pushTime: new Date(dto.pushTime),
        locationType: dto.locationType,
        metadata: dto.metadata,
      };
    });
    
    await this.deviceModel.bulkCreate(resolvedDtos, {
      updateOnDuplicate: [
        'siteId',
        'cicSiteId',
        'deviceName',
        'spaceName',
        'pushTime',
        'locationType',
        'metadata',
      ],
    });
  }

  /**
   * Find a single Confined Space device by its deviceSn.
   */
  async findByDeviceSn(deviceSn: string): Promise<ConfinedSpaceDevice | null> {
    return this.deviceModel.findOne({ where: { deviceSn } });
  }

  /**
   * Find multiple Confined Space devices by their deviceSn.
   * @param options.fields - When provided, only these attributes are selected (e.g. ['deviceSn'] for duplicate checks).
   */
  async findManyByDeviceSn(
    deviceSn: string[],
    options?: { fields?: string[] },
  ): Promise<ConfinedSpaceDevice[]> {
    const attributes = options?.fields?.length ? options.fields : undefined;
    return this.deviceModel.findAll({
      where: { deviceSn: deviceSn },
      ...(attributes && { attributes }),
    });
  }

  /**
   * Validate that all deviceSns exist in the confined_space_devices table
   */
  async validateDeviceSns(deviceSns: string[]): Promise<void> {
    const existingDevices = await this.findManyByDeviceSn(deviceSns);
    const existingDeviceSnSet = new Set(existingDevices.map((d) => d.deviceSn));
    const missingDeviceSns = deviceSns.filter((sn) => !existingDeviceSnSet.has(sn));

    if (missingDeviceSns.length > 0) {
      throw new BadRequestException(
        `Confined Space device(s) with deviceSn(s) ${missingDeviceSns.join(', ')} do not exist`,
      );
    }
  }

  /**
   * Query devices with site-based filtering, pagination, search, device status filtering, and sorting
   * Filters by user's siteId or cicSiteId
   */
  async findAllCmp(
    query: QueryConfinedSpaceDeviceDto,
    userSiteId?: string,
    userCicSiteId?: number,
  ): Promise<{
    data: ConfinedSpaceDevice[];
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
      const validSortFields = ['createdAt', 'pushTime', 'deviceName', 'deviceSn', 'onlineStatus'];
      if (validSortFields.includes(filters.sortBy)) {
        const sortOrder = filters.sortOrder || 'DESC';
        if (filters.sortBy === 'onlineStatus') {
          order.push(['deviceStatus', 'value', sortOrder]);
        } else {
          order.push([filters.sortBy, sortOrder]);
        }
      }
    }

    // Default order by createdAt descending
    if (order.length === 0) {
      order.push(['createdAt', 'DESC']);
    }

    const includeOptions: any[] = [
      {
        model: DeviceLatestMeasurement,
        as: 'latestMeasurements',
        where: {
          category4S: CATEGORY_4S.CONFINED_SPACE,
        },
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
      {
        model: DeviceLatestMeasurement,
        as: 'deviceStatus',
        required: filters.deviceStatus === 'true' ? true : false,
        where: {
          category4S: CATEGORY_4S.CONFINED_SPACE,
          measurementType: 'onlineStatus',
          ...(filters.deviceStatus === 'true' && { value: 'true' }),
        },
        attributes: ['measurementType', 'value'],
      },
    ];

    if (filters.deviceStatus === 'false') {
      const escapedCategory4S = this.deviceModel.sequelize?.escape(CATEGORY_4S.CONFINED_SPACE) || `'${CATEGORY_4S.CONFINED_SPACE}'`;
      const siteCondition = userSiteId
        ? `dlm.siteId = ${this.deviceModel.sequelize?.escape(userSiteId)}`
        : `dlm.cicSiteId = ${userCicSiteId}`;
      where[Op.and] = [
        ...(where[Op.and] || []),
        literal(`NOT EXISTS (
          SELECT 1 FROM device_latest_measurements dlm
          WHERE dlm.deviceSn = ${this.deviceModel.name}.deviceSn
            AND dlm.category4S = ${escapedCategory4S}
            AND dlm.measurementType = 'onlineStatus'
            AND dlm.value = 'true'
            AND ${siteCondition}
        )`),
      ];
    }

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
   * Find a single device by deviceSn with site-based filtering and latest measurements
   */
  async findByDeviceSnCmp(
    deviceSn: string,
    userSiteId?: string,
    userCicSiteId?: number,
  ): Promise<ConfinedSpaceDevice> {
    const where: any = { deviceSn };

    if (userSiteId) {
      where.siteId = userSiteId;
    } else if (userCicSiteId) {
      where.cicSiteId = userCicSiteId;
    } else {
      throw new BadRequestException('User must have siteId or cicSiteId');
    }

    const device = await this.deviceModel.findOne({
      where,
      include: [
        {
          model: DeviceLatestMeasurement,
          as: 'latestMeasurements',
          where: {
            category4S: CATEGORY_4S.CONFINED_SPACE,
          },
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

    if (!device) {
      throw new NotFoundException(
        `Confined Space Device with deviceSn '${deviceSn}' not found or does not belong to user's site`,
      );
    }

    return device;
  }

  /**
   * Find a single device by ID with site-based filtering and latest measurements
   */
  async findOneCmp(
    id: number,
    userSiteId?: string,
    userCicSiteId?: number,
  ): Promise<ConfinedSpaceDevice> {
    const where: any = { id };

    if (userSiteId) {
      where.siteId = userSiteId;
    } else if (userCicSiteId) {
      where.cicSiteId = userCicSiteId;
    } else {
      throw new BadRequestException('User must have siteId or cicSiteId');
    }

    const latestMeasurementWhere: any = {
      category4S: CATEGORY_4S.CONFINED_SPACE,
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
}
