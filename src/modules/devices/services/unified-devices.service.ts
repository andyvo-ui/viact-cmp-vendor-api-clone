import { Injectable, BadRequestException, Logger, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { UnifiedDevice } from 'src/database/models/unified-device.model';
import { SitesService } from 'src/modules/sites/sites.service';
import { PushUnifiedDeviceDto } from '../dto/push.unified-device.param.dto';
import { QueryUnifiedDeviceDto } from '../dto/query.unified-device.param.dto';
import { UNIFIED_DEVICE_SORT_FIELDS } from '../constants/unified-device-sort-fields.constant';

@Injectable()
export class UnifiedDevicesService {
  private readonly logger = new Logger(UnifiedDevicesService.name);

  constructor(
    @InjectModel(UnifiedDevice)
    private readonly unifiedDeviceModel: typeof UnifiedDevice,
    private readonly sitesService: SitesService,
  ) { }

  async upsertDevices(dtos: PushUnifiedDeviceDto[]): Promise<UnifiedDevice[]> {
    if (!Array.isArray(dtos) || dtos.length === 0) {
      throw new BadRequestException('Request body must be a non-empty array of devices');
    }

    const resolvedSites = await this.sitesService.batchResolveSiteIds(
      dtos.map((dto) => ({ siteId: dto.siteId, cicSiteId: dto.cicSiteId })),
    );

    const payloads: Partial<UnifiedDevice>[] = dtos.map((dto, index) => ({
      ...dto,
      siteId: resolvedSites[index].siteId,
      cicSiteId: resolvedSites[index].cicSiteId,
      pushTime: new Date(dto.pushTime),
    }));

    return this.unifiedDeviceModel.bulkCreate(payloads, {
      updateOnDuplicate: [
        'deviceName',
        'pushTime',
        'metadata',
      ],
    });
  }

  async findByDeviceSn(deviceSn: string): Promise<UnifiedDevice | null> {
    return this.unifiedDeviceModel.findOne({ where: { deviceSn } });
  }

  /**
   * Find multiple Unified devices by their deviceSn.
   * This is used by cross-module aggregations such as CMP 3D map devices API.
   * @param options.fields - When provided, only these attributes are selected (e.g. ['deviceSn'] for duplicate checks).
   */
  async findManyByDeviceSn(
    deviceSnList: string[],
    options?: { fields?: string[] },
  ): Promise<UnifiedDevice[]> {
    if (!Array.isArray(deviceSnList) || deviceSnList.length === 0) {
      return [];
    }
    const attributes = options?.fields?.length ? options.fields : undefined;
    return this.unifiedDeviceModel.findAll({
      where: { deviceSn: deviceSnList },
      ...(attributes && { attributes }),
    });
  }

  /**
   * Query devices with site-based filtering and pagination
   * Filters by user's siteId or cicSiteId
   */
  async findAll(
    query: QueryUnifiedDeviceDto,
    userSiteId?: string,
    userCicSiteId?: number,
  ): Promise<{
    data: UnifiedDevice[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  }> {
    const { page = 1, pageSize = 20, from, to, keyword, sortBy, sortOrder, deviceSn } = query;
    const offset = (page - 1) * pageSize;

    const where: any = {};

    if (userSiteId) {
      where.siteId = userSiteId;
    } else if (userCicSiteId) {
      where.cicSiteId = userCicSiteId;
    } else {
      throw new BadRequestException('User must have siteId or cicSiteId');
    }

    if (deviceSn) {
      where.deviceSn = deviceSn;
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
      ];

      // If the keyword is a number, also search by ID
      if (!isNaN(Number(keyword))) {
        searchConditions.push({ id: Number(keyword) });
      }
      where[Op.or] = searchConditions;
    }

    const finalSortBy = sortBy && (UNIFIED_DEVICE_SORT_FIELDS as readonly string[]).includes(sortBy) ? sortBy : 'createdAt';
    const finalSortOrder = sortOrder || 'DESC';

    const { rows: data, count: total } = await this.unifiedDeviceModel.findAndCountAll({
      where,
      limit: pageSize,
      offset,
      order: [[finalSortBy, finalSortOrder]],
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
   * Find a single device by deviceSn with site-based filtering
   */
  async findByDeviceSnCmp(
    deviceSn: string,
    userSiteId?: string,
    userCicSiteId?: number,
  ): Promise<UnifiedDevice> {
    const where: any = { deviceSn };

    if (userSiteId) {
      where.siteId = userSiteId;
    } else if (userCicSiteId) {
      where.cicSiteId = userCicSiteId;
    } else {
      throw new BadRequestException('User must have siteId or cicSiteId');
    }

    const device = await this.unifiedDeviceModel.findOne({ where });

    if (!device) {
      throw new NotFoundException(`Device with deviceSn ${deviceSn} not found`);
    }

    return device;
  }
}
