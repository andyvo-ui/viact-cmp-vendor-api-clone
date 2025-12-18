import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { AiMonitoringMeasurement } from 'src/database/models/ai-monitoring-measurement.model';
import { OrganizationsService } from '../../organizations/organizations.service';
import { AiMonitoringDevicesService } from './ai-monitoring-devices.service';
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
    private organizationsService: OrganizationsService,
    private aiMonitoringDevicesService: AiMonitoringDevicesService,
  ) {}

  /**
   * Resolve and validate cicSiteId from either siteId or cicSiteId
   * Returns the resolved cicSiteId
   */
  private async resolveCicSiteId(
    siteId: string | undefined,
    cicSiteId: number | undefined,
  ): Promise<number> {
    // Validate that at least one is provided
    if (!siteId && !cicSiteId) {
      throw new BadRequestException('Either siteId or cicSiteId is required');
    }

    let finalCicSiteId: number | undefined = cicSiteId;

    // If siteId is provided, get the organization and extract cicSiteId
    if (siteId) {
      try {
        const organization = await this.organizationsService.findOne(siteId);
        if (!organization.cicSiteId) {
          throw new BadRequestException(
            `Organization with siteId '${siteId}' does not have a cicSiteId`,
          );
        }
        // Use cicSiteId from organization if not already provided
        if (!finalCicSiteId) {
          finalCicSiteId = organization.cicSiteId;
        }
      } catch (error) {
        if (error instanceof NotFoundException) {
          throw new BadRequestException(
            `Invalid siteId: ${siteId}. Please ensure the siteId exists in the organizations table.`,
          );
        }
        throw error;
      }
    }

    // If cicSiteId is provided, validate it exists
    if (cicSiteId) {
      try {
        await this.organizationsService.findByCicSiteId(cicSiteId);
      } catch (error) {
        if (error instanceof NotFoundException) {
          throw new BadRequestException(
            `Invalid cicSiteId: ${cicSiteId}. Please ensure the cicSiteId exists in the organizations table.`,
          );
        }
        throw error;
      }
    }

    if (!finalCicSiteId) {
      throw new BadRequestException('Unable to resolve cicSiteId');
    }

    return finalCicSiteId;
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
      await this.organizationsService.validateSiteIds(uniqueSiteIds);
    }

    // Validate all cicSiteIds exist in the database if provided
    if (uniqueCicSiteIds.length > 0) {
      await this.organizationsService.validateCicSiteIds(uniqueCicSiteIds);
    }

    // Validate all deviceSns exist in the database
    if (uniqueDeviceSns.length > 0) {
      await this.aiMonitoringDevicesService.validateDeviceSns(uniqueDeviceSns);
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
    }));
    await this.measurementModel.bulkCreate(payload);
  }
}


