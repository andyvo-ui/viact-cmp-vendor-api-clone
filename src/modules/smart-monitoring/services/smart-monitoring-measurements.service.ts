import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { SmartMonitoringDeviceMeasurement } from 'src/database/models/smart-monitoring-device-measurement.model';
import { OrganizationsService } from '../../organizations/organizations.service';
import { SmartMonitoringDevicesService } from './smart-monitoring-devices.service';
import { SitesService } from 'src/modules/sites/sites.service';
import { PushMeasurementDto } from '../dto/push.measurement.param.dto';
import { PushMeasurementsBatchDto } from '../dto/push.measurements-batch.param.dto';

/**
 * Service for managing Smart Monitoring Device Measurement data
 * CIC 14.2HW-SW-002 Push measurements data
 */
@Injectable()
export class SmartMonitoringMeasurementsService {
  constructor(
    @InjectModel(SmartMonitoringDeviceMeasurement)
    private measurementModel: typeof SmartMonitoringDeviceMeasurement,
    private organizationsService: OrganizationsService,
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
   * Create a single measurement record
   * Validates siteId or cicSiteId exists before creating
   */
  private async createSingleMeasurement(
    siteId: string | undefined,
    cicSiteId: number | undefined,
    deviceSn: string,
    pushTime: Date,
    measurementItem: any,
    metadata: any,
  ): Promise<SmartMonitoringDeviceMeasurement> {
    // Create measurement record
    const measurement = await this.measurementModel.create({
      siteId,
      cicSiteId,
      deviceSn,
      pushTime,
      measurementType: measurementItem.type,
      dataType: this.normalizeDataType(measurementItem.dataType),
      value: measurementItem.value,
      unit: measurementItem.unit,
      metadata: metadata || null,
    });

    return measurement;
  }

  /**
   * Batch create measurement records
   * Validates all siteIds, cicSiteIds, and deviceSns exist before processing
   * Processes multiple measurements sequentially
   */
  async createBatch(
    measurements: PushMeasurementDto[],
  ): Promise<SmartMonitoringDeviceMeasurement[]> {
    // Collect all unique siteIds from the batch
    const uniqueSiteIds = [
      ...new Set(
        measurements.map((dto) => dto.siteId).filter((id): id is string => id !== undefined),
      ),
    ];

    // Collect all unique cicSiteIds from the batch (filter out undefined/null)
    const uniqueCicSiteIds = [
      ...new Set(
        measurements
          .map((dto) => dto.cicSiteId)
          .filter((id): id is number => id !== undefined && id !== null),
      ),
    ];

    // Collect all unique deviceSns from the batch
    const uniqueDeviceSns = [...new Set(measurements.map((dto) => dto.deviceSn))];

    // Validate all siteIds exist in the database
    if (uniqueSiteIds.length > 0) {
      await this.sitesService.validateSiteIds(uniqueSiteIds);
    }

    // Validate all cicSiteIds exist in the database if provided
    if (uniqueCicSiteIds.length > 0) {
      await this.sitesService.validateCicSiteIds(uniqueCicSiteIds);
    }

    // Validate all deviceSns exist in the database
    if (uniqueDeviceSns.length > 0) {
      await this.validateDeviceSns(uniqueDeviceSns);
    }

    const [siteIds, cicSiteIds] = await this.sitesService.batchResolveSiteIds(
      measurements.map((dto) => ({ siteId: dto.siteId, cicSiteId: dto.cicSiteId })),
    );

    const payloads: Partial<SmartMonitoringDeviceMeasurement>[] = measurements.map(
      (dto, index) => ({
        siteId: siteIds[index],
        cicSiteId: cicSiteIds[index],
        ...dto,
        pushTime: new Date(dto.pushTime),
      }),
    );

    return this.measurementModel.bulkCreate(payloads, {
      updateOnDuplicate: ['measurementType', 'dataType', 'value', 'unit', 'metadata', 'pushTime'],
    });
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
}
