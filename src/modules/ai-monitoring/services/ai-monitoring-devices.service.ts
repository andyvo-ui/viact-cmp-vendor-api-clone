import { Injectable, BadRequestException, Inject, Logger, NotFoundException } from '@nestjs/common';
import { Op } from 'sequelize';
import { InjectModel } from '@nestjs/sequelize';
import { AiMonitoringDevice } from 'src/database/models/ai-monitoring-device.model';
import { AiMonitoringMeasurement } from 'src/database/models/ai-monitoring-measurement.model';
import { SitesService } from 'src/modules/sites/sites.service';
import { PushAiMonitoringDeviceDto } from '../dto/push.ai-monitoring-device.param.dto';
import { QueryAiDeviceDto } from '../dto/query.ai-device.param.dto';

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
   */
  async findManyByDeviceSn(deviceSn: string[]): Promise<AiMonitoringDevice[]> {
    return this.aiMonitoringDeviceModel.findAll({ where: { deviceSn: deviceSn } });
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

    const { rows: data, count: total } = await this.aiMonitoringDeviceModel.findAndCountAll({
      where,
      limit: pageSize,
      offset,
      order: [['createdAt', 'DESC']],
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

  // TODO: Store the latest measurements, then include it in findAll function
  private async attachLatestMeasurementsToDevices(
    devices: AiMonitoringDevice[],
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

    if (userSiteId) {
      measurementWhere.siteId = userSiteId;
    } else if (userCicSiteId) {
      measurementWhere.cicSiteId = userCicSiteId;
    }

    const measurements = await this.aiMonitoringMeasurementModel.findAll({
      where: measurementWhere,
      attributes: [
        'id',
        'siteId',
        'cicSiteId',
        'deviceSn',
        'pushTime',
        'observedAt',
        'measurementType',
        'dataType',
        'value',
        'unit',
        'metadata',
        'isAdditionalMeasurement',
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
        isAdditionalMeasurement: measurement.isAdditionalMeasurement,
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
