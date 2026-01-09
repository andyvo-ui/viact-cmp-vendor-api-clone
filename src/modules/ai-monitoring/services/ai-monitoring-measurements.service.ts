import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { AiMonitoringMeasurement } from 'src/database/models/ai-monitoring-measurement.model';
import { AiMonitoringDevicesService } from './ai-monitoring-devices.service';
import { SitesService } from 'src/modules/sites/sites.service';
import { PushAiMonitoringMeasurementDto } from '../dto/push.ai-monitoring-measurement.param.dto';
import { QueryAiMeasurementDto } from '../dto/query.ai-measurement.param.dto';
import { Op } from 'sequelize';

/**
 * Service for managing AI Monitoring Device Measurement data
 * 17.2HW-AC-002 Push measurements data
 */
@Injectable()
export class AiMonitoringMeasurementsService {
  private readonly logger = new Logger(AiMonitoringMeasurementsService.name);

  constructor(
    @InjectModel(AiMonitoringMeasurement)
    private measurementModel: typeof AiMonitoringMeasurement,
    private aiMonitoringDevicesService: AiMonitoringDevicesService,
    private sitesService: SitesService,
  ) {}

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

}
