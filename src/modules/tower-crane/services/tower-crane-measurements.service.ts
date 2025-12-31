import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { TowerCraneMeasurement } from 'src/database/models/tower-crane-measurement.model';
import { OrganizationsService } from '../../organizations/organizations.service';
import { TowerCraneDevicesService } from './tower-crane-devices.service';
import { SitesService } from 'src/modules/sites/sites.service';
import { PushTowerCraneMeasurementDto } from '../dto/push.tower-crane-measurement.param.dto';

/**
 * Service for managing Tower Crane Device Measurement data
 * 15.2HW-TC-002 Push measurements data
 */
@Injectable()
export class TowerCraneMeasurementsService {
  private readonly logger = new Logger(TowerCraneMeasurementsService.name);

  constructor(
    @InjectModel(TowerCraneMeasurement)
    private measurementModel: typeof TowerCraneMeasurement,
    private organizationsService: OrganizationsService,
    private towerCraneDevicesService: TowerCraneDevicesService,
    private sitesService: SitesService,
  ) {}

  /**
   * Batch create measurement records
   * Validates all siteIds, cicSiteIds, and deviceSns exist before processing
   * Processes multiple measurements sequentially
   */
  async createBatch(measurements: PushTowerCraneMeasurementDto[]): Promise<void> {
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
      await this.towerCraneDevicesService.validateDeviceSns(uniqueDeviceSns);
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
