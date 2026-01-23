import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { ConfinedSpaceMeasurement } from 'src/database/models/confined-space-measurement.model';
import { SitesService } from '../../sites/sites.service';
import { ConfinedSpaceDevicesService } from './confined-space-devices.service';
import { PushMeasurementDto } from '../dto/push.measurement.param.dto';
import { QueryConfinedSpaceMeasurementDto } from '../dto/query.confined-space-measurement.param.dto';

/**
 * Service for managing Confined Space Device Measurement data
 * 18.2HW-GD-002 Push measurements data
 */
@Injectable()
export class ConfinedSpaceMeasurementsService {
  private readonly logger = new Logger(ConfinedSpaceMeasurementsService.name);

  constructor(
    @InjectModel(ConfinedSpaceMeasurement)
    private measurementModel: typeof ConfinedSpaceMeasurement,
    private sitesService: SitesService,
    private confinedSpaceDevicesService: ConfinedSpaceDevicesService,
  ) {}

  /**
   * Batch create measurement records using bulkInsert for better performance
   * Uses batch resolveOrganizationIds to minimize database queries
   */
  async createBatch(measurements: PushMeasurementDto[]): Promise<void> {
    if (!Array.isArray(measurements) || measurements.length === 0) {
      throw new BadRequestException('Request body must be a non-empty array of measurements');
    }

    const uniqueDeviceSns = [...new Set(measurements.map((dto) => dto.deviceSn))];
    if (uniqueDeviceSns.length > 0) {
      await this.confinedSpaceDevicesService.validateDeviceSns(uniqueDeviceSns);
    }

    const resolvedSites = await this.sitesService.batchResolveSiteIds(
      measurements.map((dto) => ({ siteId: dto.siteId, cicSiteId: dto.cicSiteId })),
    );

    const resolvedMeasurements = measurements.map((dto, index) => {
      return {
        siteId: resolvedSites[index].siteId,
        cicSiteId: resolvedSites[index].cicSiteId,
        deviceSn: dto.deviceSn,
        pushTime: new Date(dto.pushTime),
        observedAt: dto.observedAt ? new Date(dto.observedAt) : null,
        measurementType: dto.measurement.type,
        dataType: dto.measurement.dataType,
        value: dto.measurement.value,
        unit: dto.measurement.unit,
      };
    });

    await this.measurementModel.bulkCreate(resolvedMeasurements);
  }

  /**
   * Query measurements with date range, timezone support, and optional filters (deviceSn, measurementType)
   * Returns all individual measurements (no grouping or aggregation)
   * Filters by user's siteId or cicSiteId
   */
  async findAllCmp(
    query: QueryConfinedSpaceMeasurementDto,
    userSiteId?: string,
    userCicSiteId?: number,
  ): Promise<any[]> {
    const { from, to, deviceSn, measurementType } = query;

    if (!userSiteId && !userCicSiteId) {
      throw new BadRequestException('User must have siteId or cicSiteId');
    }

    const fromDate = new Date(from);
    const toDate = new Date(to);

    if (isNaN(fromDate.getTime()) || isNaN(toDate.getTime())) {
      throw new BadRequestException('Invalid date format. Dates must be in ISO 8601 format');
    }

    if (fromDate >= toDate) {
      throw new BadRequestException('from date must be before to date');
    }

    const where: any = {};

    if (userSiteId) {
      where.siteId = userSiteId;
    } else if (userCicSiteId) {
      where.cicSiteId = userCicSiteId;
    }

    if (deviceSn) {
      where.deviceSn = deviceSn;
    }

    if (measurementType) {
      where.measurementType = measurementType;
    }

    where.observedAt = {
      [Op.gte]: fromDate,
      [Op.lte]: toDate,
    };

    where.observedAt[Op.not] = null;

    const measurements = await this.measurementModel.findAll({
      where,
      order: [['observedAt', 'ASC']],
      raw: true,
    });

    return measurements;
  }
}
