import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { MobilePlantMeasurement } from 'src/database/models/mobile-plant-measurement.model';
import { OrganizationsService } from '../../organizations/organizations.service';
import { MobilePlantDevicesService } from './mobile-plant-devices.service';
import { SitesService } from 'src/modules/sites/sites.service';
import { PushMobilePlantMeasurementDto } from '../dto/push.mobile-plant-measurement.param.dto';

/**
 * Service for managing Mobile Plant Device Measurement data
 * 15.2HW-MP-002 Push measurements data
 */
@Injectable()
export class MobilePlantMeasurementsService {
  private readonly logger = new Logger(MobilePlantMeasurementsService.name);

  constructor(
    @InjectModel(MobilePlantMeasurement)
    private measurementModel: typeof MobilePlantMeasurement,
    private organizationsService: OrganizationsService,
    private mobilePlantDevicesService: MobilePlantDevicesService,
    private sitesService: SitesService,
  ) {}

  /**
   * Batch create measurement records
   * Validates all siteIds, cicSiteIds, and deviceSns exist before processing
   * Processes multiple measurements sequentially
   */
  async createBatch(measurements: PushMobilePlantMeasurementDto[]): Promise<void> {
    if (!Array.isArray(measurements) || measurements.length === 0) {
      throw new BadRequestException('Request body must be a non-empty array of measurements');
    }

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
      await this.mobilePlantDevicesService.validateDeviceSns(uniqueDeviceSns);
    }

    // Process each measurement DTO in the batch
    const payload = measurements.map((dto) => ({
      ...dto,
      measurementType: dto.measurement.type,
      dataType: dto.measurement.dataType,
      value: dto.measurement.value,
      unit: dto.measurement.unit,
      metadata: dto.metadata,
      pushTime: new Date(dto.pushTime),
      observedAt: dto.observedAt ? new Date(dto.observedAt) : null,
    }));
    await this.measurementModel.bulkCreate(payload);
  }
}
