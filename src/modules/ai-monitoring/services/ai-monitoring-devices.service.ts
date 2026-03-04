import { Injectable, BadRequestException, Inject, Logger, NotFoundException } from '@nestjs/common';
import { Op } from 'sequelize';
import { InjectModel } from '@nestjs/sequelize';
import { AiMonitoringDevice } from 'src/database/models/ai-monitoring-device.model';
import { AiMonitoringMeasurement } from 'src/database/models/ai-monitoring-measurement.model';
import { DeviceLatestMeasurement } from 'src/database/models/device-latest-measurement.model';
import { SitesService } from 'src/modules/sites/sites.service';
import { PushAiMonitoringDeviceDto } from '../dto/push.ai-monitoring-device.param.dto';
import { QueryAiDeviceDto } from '../dto/query.ai-device.param.dto';
import { CATEGORY_4S_IOT_DEVICE } from 'src/common/constants/category4s.constant';

/**
 * Service for managing AI Monitoring device data
 * 17.1HW-AC-001 Push devices data
 */
@Injectable()
export class AiMonitoringDevicesService {
  private readonly logger = new Logger(AiMonitoringDevicesService.name);

  constructor(
    @InjectModel(AiMonitoringDevice)
    private readonly aiMonitoringDeviceModel: typeof AiMonitoringDevice,
    @InjectModel(AiMonitoringMeasurement)
    private readonly aiMonitoringMeasurementModel: typeof AiMonitoringMeasurement,
    private readonly sitesService: SitesService,
  ) {}

  /**
   * Batch upsert AI Monitoring devices.
   * Validates all siteIds and cicSiteIds exist before processing,
   * similar to SmartMonitoringDevicesService.upsertBatch().
   */
  async upsertDevices(dtos: PushAiMonitoringDeviceDto[]): Promise<AiMonitoringDevice[]> {
    if (!Array.isArray(dtos) || dtos.length === 0) {
      throw new BadRequestException('Request body must be a non-empty array of devices');
    }

    const resolvedSites = await this.sitesService.batchResolveSiteIds(
      dtos.map((dto) => ({ siteId: dto.siteId, cicSiteId: dto.cicSiteId })),
    );

    const payloads: Partial<AiMonitoringDevice>[] = dtos.map((dto, index) => ({
      ...dto,
      siteId: resolvedSites[index].siteId,
      cicSiteId: resolvedSites[index].cicSiteId,
      pushTime: new Date(dto.pushTime),
    }));

    return this.aiMonitoringDeviceModel.bulkCreate(payloads, {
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
  }

  /**
   * Find a single AI Monitoring device by its deviceSn.
   */
  async findByDeviceSn(deviceSn: string): Promise<AiMonitoringDevice | null> {
    return this.aiMonitoringDeviceModel.findOne({ where: { deviceSn } });
  }

  /**
   * Find multiple AI Monitoring devices by their deviceSn.
   * @param options.fields - When provided, only these attributes are selected (e.g. ['deviceSn'] for duplicate checks).
   */
  async findManyByDeviceSn(
    deviceSn: string[],
    options?: { fields?: string[] },
  ): Promise<AiMonitoringDevice[]> {
    const attributes = options?.fields?.length ? options.fields : undefined;
    return this.aiMonitoringDeviceModel.findAll({
      where: { deviceSn: deviceSn },
      ...(attributes && { attributes }),
    });
  }

  /**
   * Validate that all deviceSns exist in the ai_monitoring_devices table
   */
  async validateDeviceSns(deviceSns: string[]): Promise<void> {
    const existingDevices = await this.findManyByDeviceSn(deviceSns);
    const existingDeviceSnSet = new Set(existingDevices.map((d) => d.deviceSn));
    const missingDeviceSns = deviceSns.filter((sn) => !existingDeviceSnSet.has(sn));

    if (missingDeviceSns.length > 0) {
      throw new BadRequestException(
        `AI Monitoring device(s) with deviceSn(s) ${missingDeviceSns.join(', ')} do not exist`,
      );
    }
  }

  /**
   * Query devices with site-based filtering and pagination
   * Filters by user's siteId or cicSiteId
   */
  async findAll(
    query: QueryAiDeviceDto,
    userSiteId?: string,
    userCicSiteId?: number,
  ): Promise<{
    data: AiMonitoringDevice[];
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

    if (filters.machineId) {
      where.machineId = filters.machineId;
    }

    if (filters.machineType !== undefined) {
      where.machineType = filters.machineType;
    }

    if (filters.searchName) {
      where.deviceName = { [Op.like]: `%${filters.searchName}%` };
    }

    const measurementIncludeWhere: any = {
      category4S: CATEGORY_4S_IOT_DEVICE.AI_MONITORING,
    };

    if (userSiteId) {
      measurementIncludeWhere.siteId = userSiteId;
    } else if (userCicSiteId) {
      measurementIncludeWhere.cicSiteId = userCicSiteId;
    }

    const { rows: data, count: total } = await this.aiMonitoringDeviceModel.findAndCountAll({
      where,
      limit: pageSize,
      offset,
      order: [['createdAt', 'DESC']],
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
  ): Promise<AiMonitoringDevice> {
    const where: any = { id };

    if (userSiteId) {
      where.siteId = userSiteId;
    } else if (userCicSiteId) {
      where.cicSiteId = userCicSiteId;
    } else {
      throw new BadRequestException('User must have siteId or cicSiteId');
    }

    const device = await this.aiMonitoringDeviceModel.findOne({ where });

    if (!device) {
      throw new NotFoundException(`Device with id ${id} not found`);
    }

    return device;
  }
}
