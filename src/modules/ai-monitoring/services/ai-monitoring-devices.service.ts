import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { AiMonitoringDevice } from 'src/database/models/ai-monitoring-device.model';
import { OrganizationsService } from '../../organizations/organizations.service';
import { SitesService } from 'src/modules/sites/sites.service';
import { PushAiMonitoringDeviceDto } from '../dto/push.ai-monitoring-device.param.dto';

/**
 * Service for managing AI Monitoring device data
 * 17.1HW-AC-001 Push devices data
 */
@Injectable()
export class AiMonitoringDevicesService {
  constructor(
    @InjectModel(AiMonitoringDevice)
    private readonly aiMonitoringDeviceModel: typeof AiMonitoringDevice,
    private readonly organizationsService: OrganizationsService,
    private readonly sitesService: SitesService,
  ) {}

  /**
   * Batch upsert AI Monitoring devices.
   * Validates all siteIds and cicSiteIds exist before processing,
   * similar to SmartMonitoringDevicesService.upsertBatch().
   */
  async upsertDevices(dtos: PushAiMonitoringDeviceDto[]): Promise<AiMonitoringDevice[]> {
    if (!Array.isArray(dtos) || dtos.length === 0) {
      throw new BadRequestException('Request body must be a non-empty array of devices');
    }

    const resolvedSites = await this.sitesService.batchResolveSiteIds(
      dtos.map((dto) => ({ siteId: dto.siteId, cicSiteId: dto.cicSiteId })),
    );

    const payloads: Partial<AiMonitoringDevice>[] = dtos.map((dto, index) => ({
      ...dto,
      siteId: resolvedSites[index].siteId,
      cicSiteId: resolvedSites[index].cicSiteId,
      pushTime: new Date(dto.pushTime),
    }));

    return this.aiMonitoringDeviceModel.bulkCreate(payloads, {
      updateOnDuplicate: [
        'deviceSn',
        'siteId',
        'cicSiteId',
        'deviceName',
        'machineId',
        'machineType',
        'pushTime',
        'metadata',
      ],
    });
  }

  /**
   * Find a single AI Monitoring device by its deviceSn.
   */
  async findByDeviceSn(deviceSn: string): Promise<AiMonitoringDevice | null> {
    return this.aiMonitoringDeviceModel.findOne({ where: { deviceSn } });
  }

  /**
   * Find multiple AI Monitoring devices by their deviceSn.
   */
  async findManyByDeviceSn(deviceSn: string[]): Promise<AiMonitoringDevice[]> {
    return this.aiMonitoringDeviceModel.findAll({ where: { deviceSn: deviceSn } });
  }

  /**
   * Validate that all deviceSns exist in the ai_monitoring_devices table
   */
  async validateDeviceSns(deviceSns: string[]): Promise<void> {
    const existingDevices = await this.findManyByDeviceSn(deviceSns);
    const existingDeviceSnSet = new Set(existingDevices.map((d) => d.deviceSn));
    const missingDeviceSns = deviceSns.filter((sn) => !existingDeviceSnSet.has(sn));

    if (missingDeviceSns.length > 0) {
      throw new BadRequestException(
        `AI Monitoring device(s) with deviceSn(s) ${missingDeviceSns.join(', ')} do not exist`,
      );
    }
  }
}
