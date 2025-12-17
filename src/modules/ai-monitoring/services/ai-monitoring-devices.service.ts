import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { AiMonitoringDevice } from 'src/database/models/ai-monitoring-device.model';
import { OrganizationsService } from '../../organizations/organizations.service';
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
  ) {}

  /**
   * Validate organization based on siteId or cicSiteId and return normalized IDs.
   */
  private async resolveOrganizationIds(
    dto: PushAiMonitoringDeviceDto,
  ): Promise<{ siteId: string; cicSiteId?: number }> {
    const org = await this.organizationsService.findOne(dto.siteId);

    if (dto.cicSiteId && org.cicSiteId && org.cicSiteId !== dto.cicSiteId) {
      throw new BadRequestException(
        `Provided cicSiteId '${dto.cicSiteId}' does not match organization '${dto.siteId}'`,
      );
    }

    return { siteId: org.siteId, cicSiteId: dto.cicSiteId ?? org.cicSiteId };
  }

  /**
   * Get all related siteIds for an organization: itself, ancestors, and descendants.
   */
  private async getHierarchySiteIds(siteId: string): Promise<string[]> {
    const org = await this.organizationsService.findOne(siteId);
    const [ancestors, descendants] = await Promise.all([org.getAncestors(), org.getDescendants()]);

    const ids = new Set<string>();
    ids.add(org.siteId);
    ancestors.forEach((a) => ids.add(a.siteId));
    descendants.forEach((d) => ids.add(d.siteId));

    return Array.from(ids);
  }

  /**
   * Upsert (create or update) a single AI Monitoring device data keyed by deviceSn.
   */
  async upsertDevice(dto: PushAiMonitoringDeviceDto): Promise<AiMonitoringDevice> {
    const { siteId, cicSiteId } = await this.resolveOrganizationIds(dto);

    const pushTime = new Date(dto.pushTime);
    if (isNaN(pushTime.getTime())) {
      throw new BadRequestException('Invalid pushTime format. Must be ISO 8601');
    }

    const payload = {
      siteId,
      cicSiteId,
      deviceSn: dto.deviceSn,
      deviceName: dto.deviceName,
      machineId: dto.machineId,
      machineType: dto.machineType,
      pushTime,
      metadata: dto.metadata,
    };

    const existing = await this.aiMonitoringDeviceModel.findOne({
      where: { deviceSn: dto.deviceSn },
    });

    if (existing) {
      await existing.update(payload);
      return existing;
    }

    return this.aiMonitoringDeviceModel.create(payload);
  }

  /**
   * Batch upsert AI Monitoring devices.
   * Validates all siteIds and cicSiteIds exist before processing,
   * similar to SmartMonitoringDevicesService.upsertBatch().
   */
  async upsertDevices(dtos: PushAiMonitoringDeviceDto[]): Promise<AiMonitoringDevice[]> {
    if (!Array.isArray(dtos) || dtos.length === 0) {
      throw new BadRequestException('Request body must be a non-empty array of devices');
    }

    // Collect all unique siteIds from the batch
    const uniqueSiteIds = [...new Set(dtos.map((dto) => dto.siteId))];

    // Collect all unique cicSiteIds from the batch (filter out undefined/null)
    const uniqueCicSiteIds = [
      ...new Set(
        dtos
          .map((dto) => dto.cicSiteId)
          .filter((id): id is number => id !== undefined && id !== null),
      ),
    ];

    // Validate all siteIds exist in the database (reusing OrganizationsService)
    for (const siteId of uniqueSiteIds) {
      await this.organizationsService.findOne(siteId);
    }

    // Validate all cicSiteIds exist in the database if provided (reusing OrganizationsService)
    for (const cicSiteId of uniqueCicSiteIds) {
      await this.organizationsService.findByCicSiteId(cicSiteId);
    }

    const results: AiMonitoringDevice[] = [];
    for (const dto of dtos) {
      const device = await this.upsertDevice(dto);
      results.push(device);
    }

    return results;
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
