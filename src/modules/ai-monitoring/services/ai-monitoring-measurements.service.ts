import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { AiMonitoringMeasurement } from 'src/database/models/ai-monitoring-measurement.model';
import { AiMonitoringDevicesService } from './ai-monitoring-devices.service';
import { SitesService } from 'src/modules/sites/sites.service';
import { PushAiMonitoringMeasurementDto } from '../dto/push.ai-monitoring-measurement.param.dto';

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
      pushTime: new Date(dto.pushTime),
    }));

    await this.measurementModel.bulkCreate(resolvedMeasurements);
  }
}
