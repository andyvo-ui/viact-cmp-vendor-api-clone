import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { ScaffoldCouplerMeasurement } from 'src/database/models/scaffold-coupler-measurement.model';
import { SitesService } from '../../sites/sites.service';
import { PushScaffoldCouplerMeasurementDto } from '../dto/push.scaffold-coupler-measurement.param.dto';
import { ScaffoldCouplerDevicesService } from './scaffold-coupler-devices.service';

/**
 * Service for managing Scaffold Coupler measurement data
 * 23.2HW-SCF-002 Push measurements data
 */
@Injectable()
export class ScaffoldCouplerMeasurementsService {
  constructor(
    @InjectModel(ScaffoldCouplerMeasurement)
    private readonly measurementModel: typeof ScaffoldCouplerMeasurement,
    private readonly sitesService: SitesService,
    private readonly scaffoldCouplerDevicesService: ScaffoldCouplerDevicesService,
  ) {}

  async createBatch(measurements: PushScaffoldCouplerMeasurementDto[]): Promise<void> {
    if (!Array.isArray(measurements) || measurements.length === 0) {
      throw new BadRequestException('Request body must be a non-empty array of measurements');
    }

    const uniqueDeviceSns = [...new Set(measurements.map((dto) => dto.deviceSn))];
    if (uniqueDeviceSns.length > 0) {
      await this.scaffoldCouplerDevicesService.validateDeviceSns(uniqueDeviceSns);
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
}


