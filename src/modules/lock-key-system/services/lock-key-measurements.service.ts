import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { LockKeyMeasurement } from 'src/database/models/lock-key-measurement.model';
import { SitesService } from '../../sites/sites.service';
import { LockKeyDevicesService } from './lock-key-devices.service';
import { PushMeasurementDto } from '../dto/push.measurement.param.dto';

/**
 * Service for managing Lock & Key Measurement data
 * 19.2HW-ELK-002 Push measurements data
 */
@Injectable()
export class LockKeyMeasurementsService {
  private readonly logger = new Logger(LockKeyMeasurementsService.name);

  constructor(
    @InjectModel(LockKeyMeasurement)
    private measurementModel: typeof LockKeyMeasurement,
    private sitesService: SitesService,
    private lockKeyDevicesService: LockKeyDevicesService,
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
      await this.lockKeyDevicesService.validateDeviceSns(uniqueDeviceSns);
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
        metadata: dto.metadata,
      };
    });

    await this.measurementModel.bulkCreate(resolvedMeasurements);
  }
}

