import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { ConfinedSpaceMeasurement } from 'src/database/models/confined-space-measurement.model';
import { OrganizationsService } from '../../organizations/organizations.service';
import { ConfinedSpaceDevicesService } from './confined-space-devices.service';
import { PushMeasurementDto } from '../dto/push.measurement.param.dto';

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
    private organizationsService: OrganizationsService,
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

    const resolvedOrgs = await this.organizationsService.batchResolveOrganizationIds(
      measurements.map((dto) => ({ siteId: dto.siteId, cicSiteId: dto.cicSiteId })),
    );

    const resolvedMeasurements = measurements.map((dto, index) => {
      return {
        siteId: resolvedOrgs[index].siteId,
        cicSiteId: resolvedOrgs[index].cicSiteId,
        deviceSn: dto.deviceSn,
        pushTime: new Date(dto.pushTime),
        measurementType: dto.measurement.type,
        dataType: dto.measurement.dataType,
        value: dto.measurement.value,
        unit: dto.measurement.unit,
      };
    });

    await this.measurementModel.bulkCreate(resolvedMeasurements);
  }
}
