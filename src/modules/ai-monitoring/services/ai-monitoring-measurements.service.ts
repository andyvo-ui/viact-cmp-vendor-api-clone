import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
  Inject,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { ConfigService } from '@nestjs/config';
import { AiMonitoringMeasurement } from 'src/database/models/ai-monitoring-measurement.model';
import { AiMonitoringDevicesService } from './ai-monitoring-devices.service';
import { SitesService } from 'src/modules/sites/sites.service';
import { PushAiMonitoringMeasurementDto } from '../dto/push.ai-monitoring-measurement.param.dto';
import { QueryAiMeasurementDto } from '../dto/query.ai-measurement.param.dto';
import { SpVendorService } from 'src/sp-vendor/sp-vendor.service';
import {
  SpVendorMeasurementFieldDto,
  SpVendorMeasurementsResponseDataDto,
} from 'src/sp-vendor/dto/sp-vendor-measurement.dto';
import { IMessageBroker } from 'src/common/interfaces/message-broker.interface';
import {
  QUEUE_MESSAGE_PATTERNS,
  AI_MONITORING_MESSAGE_TYPES,
} from 'src/common/constants/message-patterns.constant';
import { Op } from 'sequelize';

/**
 * Service for managing AI Monitoring Device Measurement data
 * 17.2HW-AC-002 Push measurements data
 */
@Injectable()
export class AiMonitoringMeasurementsService {
  private readonly logger = new Logger(AiMonitoringMeasurementsService.name);
  private readonly pageSize: number;

  constructor(
    @InjectModel(AiMonitoringMeasurement)
    private measurementModel: typeof AiMonitoringMeasurement,
    private aiMonitoringDevicesService: AiMonitoringDevicesService,
    private sitesService: SitesService,
    @Inject('MESSAGE_BROKER')
    private readonly messageBroker: IMessageBroker,
    private readonly configService: ConfigService,
  ) {
    this.pageSize = this.configService.get<number>('SP_PULL_PAGE_SIZE', 200);
  }

  /**
   * Batch create measurement records
   * Validates all siteIds, cicSiteIds, and deviceSns exist before processing
   * Processes multiple measurements sequentially
   */
  async createBatch(measurements: PushAiMonitoringMeasurementDto[]): Promise<void> {
    if (!Array.isArray(measurements) || measurements.length === 0) {
      throw new BadRequestException('Request body must be a non-empty array of measurements');
    }

    // Validate all deviceSns exist in the database
    const uniqueDeviceSns = [...new Set(measurements.map((dto) => dto.deviceSn))];
    if (uniqueDeviceSns.length > 0) {
      await this.aiMonitoringDevicesService.validateDeviceSns(uniqueDeviceSns);
    }

    const resolvedSites = await this.sitesService.batchResolveSiteIds(
      measurements.map((dto) => ({ siteId: dto.siteId, cicSiteId: dto.cicSiteId })),
    );

    const resolvedMeasurements = measurements.map((dto, index) => ({
      ...dto,
      siteId: resolvedSites[index].siteId,
      cicSiteId: resolvedSites[index].cicSiteId,
      measurementType: dto.measurement.type,
      dataType: dto.measurement.dataType,
      value: dto.measurement.value,
      unit: dto.measurement.unit,
      metadata: dto.metadata,
      pushTime: new Date(dto.pushTime),
      observedAt: dto.observedAt ? new Date(dto.observedAt) : null,
    }));

    await this.measurementModel.bulkCreate(resolvedMeasurements);
  }

  /**
   * Query measurements with site-based filtering and pagination
   * Filters by user's siteId or cicSiteId
   */
  async findAll(
    query: QueryAiMeasurementDto,
    userSiteId?: string,
    userCicSiteId?: number,
  ): Promise<{
    data: AiMonitoringMeasurement[];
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
      throw new BadRequestException('User must have siteId or cicSiteId for measurements');
    }

    if (filters.deviceSn) {
      where.deviceSn = filters.deviceSn;
    }

    if (filters.measurementType) {
      where.measurementType = filters.measurementType;
    }

    if (filters.startDate || filters.endDate) {
      where.pushTime = {};
      if (filters.startDate) {
        where.pushTime[Op.gte] = new Date(filters.startDate);
      }
      if (filters.endDate) {
        where.pushTime[Op.lte] = new Date(filters.endDate);
      }
    }

    const { rows: data, count: total } = await this.measurementModel.findAndCountAll({
      where,
      limit: pageSize,
      offset,
      order: [['pushTime', 'DESC']],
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
   * Find a single measurement by ID with site-based filtering
   */
  async findOne(id: number, userCicSiteId?: number): Promise<AiMonitoringMeasurement> {
    const where: any = { id };

    if (userCicSiteId) {
      where.cicSiteId = userCicSiteId;
    } else {
      throw new BadRequestException('User must have cicSiteId for measurements');
    }

    const measurement = await this.measurementModel.findOne({ where });

    if (!measurement) {
      throw new NotFoundException(`Measurement with id ${id} not found`);
    }

    return measurement;
  }

  /**
   * Handle pull AI Monitoring measurements from vendor API
   * Fetches measurements from SP vendor and publishes them to message queue
   */
  async handlePullMeasurements(siteId: string): Promise<void> {
    try {
      this.logger.log(`[SERVICE] Pulling AI Monitoring measurements for siteId: ${siteId}`);

      const siteVendorConfig = await this.sitesService.getVendorKeysBySite(siteId);
      if (!siteVendorConfig) {
        throw new InternalServerErrorException(`Site with siteId '${siteId}' keys not found`);
      }

      const startTime = new Date(
        siteVendorConfig.lastSyncedAt ||
        new Date(new Date().setMinutes(new Date().getMinutes() - 5)).toISOString(),
      ).toISOString();
      const endTime = new Date().toISOString();

      const spVendor = new SpVendorService({
        baseUrl: siteVendorConfig.baseUrl,
        oauth2Url: siteVendorConfig.oauth2Url,
        clientId: siteVendorConfig.clientId,
        clientSecret: siteVendorConfig.clientSecret,
        siteId: siteId,
      });

      const { data } = await spVendor.getMeasurements({
        siteId: siteId,
        pageNum: 1,
        pageSize: this.pageSize,
        startTime,
        endTime,
      });
      this.addMeasurementTask(data, siteId);

      let pageNum = data.pageNum + 1;
      while (pageNum <= Math.ceil(data.totalCount / data.pageSize)) {
        const { data: nextPageData } = await spVendor.getMeasurements({
          siteId: siteId,
          pageNum: pageNum,
          pageSize: this.pageSize,
          startTime,
          endTime,
        });
        pageNum++;
        this.addMeasurementTask(nextPageData, siteId);
      }

      this.logger.log(
        `[SERVICE] Synced ${pageNum - 1} pages of ai_monitoring measurements for siteId: ${siteId} from ${startTime} to ${endTime}`,
      );
    } catch (error) {
      this.logger.error(`Failed to pull ai_monitoring measurements: ${error.message}`);
      throw error;
    }
  }

  /**
   * Publish measurements to message queue
   */
  addMeasurementTask(data: SpVendorMeasurementsResponseDataDto, siteId: string): void {
    const measurements: PushAiMonitoringMeasurementDto[] = data.list.filter((measurement) => measurement.category4S === 'ai-monitoring').flatMap((measurement) => {
      const allMeasurements: (SpVendorMeasurementFieldDto & {
        isAdditionalMeasurement?: boolean;
      })[] = [
          ...measurement.measurements,
          ...(measurement.additionalMeasurements?.map((it) => ({
            ...it,
            isAdditionalMeasurement: true,
          })) || []),
        ];

      return allMeasurements.map((field) => ({
        siteId: measurement.siteId,
        cicSiteId: measurement.cicSiteId,
        deviceSn: measurement.deviceSn,
        pushTime: measurement.pushAt,
        observedAt: field.observedAt,
        isAdditionalMeasurement: field.isAdditionalMeasurement,
        measurement: {
          type: field.metricType,
          dataType: field.dataType,
          value:
            typeof field.value === 'object' ? JSON.stringify(field.value) : String(field.value),
          unit: field.unit || '',
        },
        metadata: measurement.additionalProperties
          ? {
            coordinateSystem: measurement.additionalProperties.coordinateSystem,
            zoneId: measurement.additionalProperties.zoneId,
          }
          : undefined,
      }));
    });

    this.messageBroker.publish(QUEUE_MESSAGE_PATTERNS.AI_MONITORING_MEASUREMENT, {
      type: AI_MONITORING_MESSAGE_TYPES.MEASUREMENT,
      data: measurements,
      siteId: siteId,
    });

    this.logger.log(
      `[SERVICE] Published ${measurements.length} measurements to queue for siteId: ${siteId}`,
    );
  }
}
