import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { SmartMonitoringDeviceMeasurement } from 'src/database/models/smart-monitoring-device-measurement.model';
import { SmartMonitoringDevicesService } from './smart-monitoring-devices.service';
import { SitesService } from 'src/modules/sites/sites.service';
import { PushMeasurementDto } from '../dto/push.measurement.param.dto';
import { QuerySmartMonitoringMeasurementDto } from '../dto/query.smart-monitoring-measurement.param.dto';

/**
 * Service for managing Smart Monitoring Device Measurement data
 * CIC 14.2HW-SW-002 Push measurements data
 */
@Injectable()
export class SmartMonitoringMeasurementsService {
  constructor(
    @InjectModel(SmartMonitoringDeviceMeasurement)
    private measurementModel: typeof SmartMonitoringDeviceMeasurement,
    private smartMonitoringDevicesService: SmartMonitoringDevicesService,
    private sitesService: SitesService,
  ) {}

  /**
   * Normalize dataType to capitalized format (String, Number, Integer)
   */
  private normalizeDataType(dataType: string): string {
    const normalized = dataType.toLowerCase();
    if (normalized === 'string') return 'String';
    if (normalized === 'number') return 'Number';
    if (normalized === 'integer') return 'Integer';
    return dataType; // Return as-is if not recognized
  }

  /**
   * Batch create measurement records
   * Validates all siteIds, cicSiteIds, and deviceSns exist before processing
   * Processes multiple measurements sequentially
   * Flattens measurement arrays so each measurement item becomes a separate record
   */
  async createBatch(
    measurements: PushMeasurementDto[],
  ): Promise<SmartMonitoringDeviceMeasurement[]> {
    // Collect all unique deviceSns from the batch
    const uniqueDeviceSns = [...new Set(measurements.map((dto) => dto.deviceSn))];

    // Validate all deviceSns exist in the database
    if (uniqueDeviceSns.length > 0) {
      await this.validateDeviceSns(uniqueDeviceSns);
    }

    const resolvedSites = await this.sitesService.batchResolveSiteIds(
      measurements.map((dto) => ({ siteId: dto.siteId, cicSiteId: dto.cicSiteId })),
    );

    // Flatten: each measurement item in the measurement array becomes a separate record
    const payloads: Partial<SmartMonitoringDeviceMeasurement>[] = [];
    measurements.forEach((dto, index) => {
      // Each item in the measurement array becomes a separate database record
      dto.measurement.forEach((measurementItem) => {
        payloads.push({
          siteId: resolvedSites[index].siteId,
          cicSiteId: resolvedSites[index].cicSiteId,
          deviceSn: dto.deviceSn,
          pushTime: new Date(dto.pushTime),
          observedAt: dto.observedAt ? new Date(dto.observedAt) : null,
          measurementType: measurementItem.type,
          dataType: this.normalizeDataType(measurementItem.dataType),
          value: measurementItem.value,
          unit: measurementItem.unit,
          metadata: dto.metadata || null,
        });
      });
    });
    return this.measurementModel.bulkCreate(payloads);
  }

  /**
   * Validate that all deviceSns exist in the smart_monitoring_devices table
   */
  private async validateDeviceSns(deviceSns: string[]): Promise<void> {
    const invalidDeviceSns: string[] = [];

    // Check each deviceSn
    for (const deviceSn of deviceSns) {
      try {
        await this.smartMonitoringDevicesService.findByDeviceSn(deviceSn);
      } catch (error) {
        if (error instanceof NotFoundException) {
          invalidDeviceSns.push(deviceSn);
        } else {
          // Re-throw if it's not a NotFoundException
          throw error;
        }
      }
    }

    // If any deviceSns are invalid, throw a BadRequestException with all invalid IDs
    if (invalidDeviceSns.length > 0) {
      throw new BadRequestException(
        `Invalid deviceSn(s): ${invalidDeviceSns.join(', ')}. Please ensure all deviceSns exist in the smart_monitoring_devices table.`,
      );
    }
  }

  /**
   * Query measurements with date range, timezone support, and optional filters (deviceSn, measurementType)
   * Returns all individual measurements (no grouping or aggregation)
   * Filters by user's siteId or cicSiteId
   */
  async findAllCmp(
    query: QuerySmartMonitoringMeasurementDto,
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
