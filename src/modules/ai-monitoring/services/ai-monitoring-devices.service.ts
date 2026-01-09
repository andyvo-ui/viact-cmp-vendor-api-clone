import {
  Injectable,
  BadRequestException,
  Inject,
  Logger,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { ConfigService } from '@nestjs/config';
import { AiMonitoringDevice } from 'src/database/models/ai-monitoring-device.model';
import { AiMonitoringMeasurement } from 'src/database/models/ai-monitoring-measurement.model';
import { SitesService } from 'src/modules/sites/sites.service';
import { PushAiMonitoringDeviceDto } from '../dto/push.ai-monitoring-device.param.dto';
import { QueryAiDeviceDto } from '../dto/query.ai-device.param.dto';
import { SpVendorService } from 'src/sp-vendor/sp-vendor.service';
import {
  AI_MONITORING_MESSAGE_TYPES,
  QUEUE_MESSAGE_PATTERNS,
} from 'src/common/constants/message-patterns.constant';
import { IMessageBroker } from 'src/common/interfaces/message-broker.interface';
import {
  SpVendorDevicesResponseDataDto,
  SpVendorDevicesResponseDto,
} from 'src/sp-vendor/dto/sp-vendor-device.dto';
import { Op, Sequelize } from 'sequelize';
/**
 * Service for managing AI Monitoring device data
 * 17.1HW-AC-001 Push devices data
 */
@Injectable()
export class AiMonitoringDevicesService {
  private readonly logger = new Logger(AiMonitoringDevicesService.name);
  private readonly pageSize: number;
  constructor(
    @InjectModel(AiMonitoringDevice)
    private readonly aiMonitoringDeviceModel: typeof AiMonitoringDevice,
    @InjectModel(AiMonitoringMeasurement)
    private readonly aiMonitoringMeasurementModel: typeof AiMonitoringMeasurement,
    private readonly sitesService: SitesService,
    @Inject('MESSAGE_BROKER')
    private readonly messageBroker: IMessageBroker,
    private readonly configService: ConfigService,
  ) {
    this.pageSize = this.configService.get<number>('SP_PULL_PAGE_SIZE', 200);
  }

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
   * Handle pull AI Monitoring devices from vendor API
   */
  async handlePullDevices(siteId: string, category4S: string): Promise<void> {
    try {
      this.logger.log(
        `[SERVICE] Pulling AI Monitoring devices for siteId: ${siteId} category4S: ${category4S}`,
      );

      const siteVendorConfig = await this.sitesService.getVendorKeysBySite(siteId);
      if (!siteVendorConfig) {
        throw new InternalServerErrorException(`Site with siteId '${siteId}' not found`);
      }

      let startTime = new Date(
        siteVendorConfig.lastSyncedAt ||
        new Date(new Date().setMinutes(new Date().getMinutes() - 5)).toISOString(),
      ).toISOString();
      let endTime = new Date().toISOString();

      const spVendor = new SpVendorService({
        baseUrl: siteVendorConfig.baseUrl,
        oauth2Url: siteVendorConfig.oauth2Url,
        clientId: siteVendorConfig.clientId,
        clientSecret: siteVendorConfig.clientSecret,
        siteId: siteId,
      });

      const { data } = await spVendor.getDevices({
        siteId: siteId,
        category4S: category4S,
        pageNum: 1,
        pageSize: this.pageSize,
        startTime,
        endTime,
      });
      this.publishDevices(data, siteId);

      // Emit new job to pull next page
      let pageNum = data.pageNum + 1;
      while (pageNum <= Math.ceil(data.totalCount / data.pageSize)) {
        const { data: nextPageData } = await spVendor.getDevices({
          siteId: siteId,
          category4S: category4S,
          pageNum: pageNum,
          pageSize: this.pageSize,
          startTime,
          endTime,
        });
        pageNum++;
        this.publishDevices(nextPageData, siteId);
      }

      this.logger.log(
        `[SERVICE] Synced ${pageNum - 1} pages data of ai_monitoring devices for siteId: ${siteId} from ${startTime} to ${endTime}`,
      );
    } catch (error) {
      this.logger.error(`Failed to publish ai_monitoring devices batch: ${error.message}`);
    }
  }

  publishDevices(data: SpVendorDevicesResponseDataDto, siteId: string): void {
    const devices: Partial<AiMonitoringDevice>[] = data.list.map(
      (device) => device.toCMPDevice() as Partial<AiMonitoringDevice>,
    );

    this.messageBroker.publish(QUEUE_MESSAGE_PATTERNS.AI_MONITORING_DEVICE, {
      type: AI_MONITORING_MESSAGE_TYPES.DEVICE,
      data: devices,
      siteId: siteId,
    });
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
      order: [
        ['pushTime', 'DESC'],
      ],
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
  async findOne(id: number, userSiteId?: string, userCicSiteId?: number): Promise<AiMonitoringDevice> {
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
