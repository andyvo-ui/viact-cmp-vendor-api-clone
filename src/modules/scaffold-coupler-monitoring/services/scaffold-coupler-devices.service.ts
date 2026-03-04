import { Injectable, BadRequestException, Logger, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { ScaffoldCouplerDevice } from 'src/database/models/scaffold-coupler-device.model';
import { DeviceLatestMeasurement } from 'src/database/models/device-latest-measurement.model';
import { PushScaffoldCouplerDeviceDto } from '../dto/push.scaffold-coupler-device.param.dto';
import { QueryScaffoldCouplerDeviceDto } from '../dto/query.scaffold-coupler-device.param.dto';
import { SitesService } from '../../sites/sites.service';
import { CATEGORY_4S_IOT_DEVICE } from 'src/common/constants/category4s.constant';

@Injectable()
export class ScaffoldCouplerDevicesService {
  private readonly logger = new Logger(ScaffoldCouplerDevicesService.name);

  constructor(
    @InjectModel(ScaffoldCouplerDevice)
    private readonly scaffoldCouplerDeviceModel: typeof ScaffoldCouplerDevice,
    @InjectModel(DeviceLatestMeasurement)
    private readonly deviceLatestMeasurementModel: typeof DeviceLatestMeasurement,
    private readonly sitesService: SitesService,
  ) {}

  async upsertDevices(devices: PushScaffoldCouplerDeviceDto[]): Promise<void> {
    if (!Array.isArray(devices) || devices.length === 0) {
      throw new BadRequestException('Request body must be a non-empty array of devices');
    }

    const resolvedSites = await this.sitesService.batchResolveSiteIds(
      devices.map((dto) => ({ siteId: dto.siteId, cicSiteId: dto.cicSiteId })),
    );

    const records = devices.map((device, index) => ({
      siteId: resolvedSites[index].siteId,
      cicSiteId: resolvedSites[index].cicSiteId,
      deviceSn: device.deviceSn,
      deviceName: device.deviceName,
      expirationTime: device.expirationTime,
      deviceType: device.deviceType,
      direction: device.direction,
      locationDesc: device.locationDesc,
    }));

    await this.scaffoldCouplerDeviceModel.bulkCreate(records, {
      updateOnDuplicate: [
        'siteId',
        'cicSiteId',
        'deviceName',
        'expirationTime',
        'deviceType',
        'direction',
        'locationDesc',
      ],
    });
  }

  /**
   * Find multiple Scaffold Coupler devices by their deviceSn.
   * @param options.fields - When provided, only these attributes are selected (e.g. ['deviceSn'] for duplicate checks).
   */
  async findManyByDeviceSn(
    deviceSn: string[],
    options?: { fields?: string[] },
  ): Promise<ScaffoldCouplerDevice[]> {
    const attributes = options?.fields?.length ? options.fields : undefined;
    return this.scaffoldCouplerDeviceModel.findAll({
      where: { deviceSn },
      ...(attributes && { attributes }),
    });
  }

  async validateDeviceSns(deviceSns: string[]): Promise<void> {
    const existingDevices = await this.findManyByDeviceSn(deviceSns);
    const existingDeviceSnSet = new Set(existingDevices.map((d) => d.deviceSn));
    const missingDeviceSns = deviceSns.filter((sn) => !existingDeviceSnSet.has(sn));
    if (missingDeviceSns.length > 0) {
      throw new BadRequestException(
        `Scaffold Coupler device(s) with deviceSn(s) ${missingDeviceSns.join(', ')} do not exist`,
      );
    }
  }

  /**
   * Query devices with site-based filtering, pagination, search, deviceType/direction filtering, and sorting
   * Filters by user's siteId or cicSiteId
   * Includes latestMeasurements from DeviceLatestMeasurement
   */
  async findAllCmp(
    query: QueryScaffoldCouplerDeviceDto,
    userSiteId?: string,
    userCicSiteId?: number,
  ): Promise<{
    data: ScaffoldCouplerDevice[];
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

    if (filters.deviceType !== undefined) {
      where.deviceType = filters.deviceType;
    }

    if (filters.direction !== undefined) {
      where.direction = filters.direction;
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
      category4S: CATEGORY_4S_IOT_DEVICE.SCAFFOLD_COUPLER,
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

    const { rows: data, count: total } = await this.scaffoldCouplerDeviceModel.findAndCountAll({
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
  ): Promise<ScaffoldCouplerDevice> {
    const where: any = { id };

    if (userSiteId) {
      where.siteId = userSiteId;
    } else if (userCicSiteId) {
      where.cicSiteId = userCicSiteId;
    } else {
      throw new BadRequestException('User must have siteId or cicSiteId');
    }

    const latestMeasurementWhere: any = {
      category4S: CATEGORY_4S_IOT_DEVICE.SCAFFOLD_COUPLER,
    };

    if (userSiteId) {
      latestMeasurementWhere.siteId = userSiteId;
    } else if (userCicSiteId) {
      latestMeasurementWhere.cicSiteId = userCicSiteId;
    }

    const device = await this.scaffoldCouplerDeviceModel.findOne({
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
