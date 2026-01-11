import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { ConfinedSpaceDevice } from 'src/database/models/confined-space-device.model';
import { SitesService } from '../../sites/sites.service';
import { UpsertConfinedSpaceDeviceDto } from '../dto/upsert.device.param.dto';

/**
 * Service for managing Confined Space device data
 * 18.1HW-GD-001 Push devices data
 */
@Injectable()
export class ConfinedSpaceDevicesService {
  private readonly logger = new Logger(ConfinedSpaceDevicesService.name);

  constructor(
    @InjectModel(ConfinedSpaceDevice)
    private readonly deviceModel: typeof ConfinedSpaceDevice,
    private readonly sitesService: SitesService,
  ) {}

  /**
   * Batch upsert Confined Space devices using bulkInsert for better performance
   * Uses batch resolveOrganizationIds to minimize database queries
   */
  async upsertDevices(dtos: UpsertConfinedSpaceDeviceDto[]): Promise<void> {
    if (!Array.isArray(dtos) || dtos.length === 0) {
      throw new BadRequestException('Request body must be a non-empty array of devices');
    }

    const resolvedSites = await this.sitesService.batchResolveSiteIds(
      dtos.map((dto) => ({ siteId: dto.siteId, cicSiteId: dto.cicSiteId })),
    );

    const resolvedDtos = dtos.map((dto, index) => {
      return {
        siteId: resolvedSites[index].siteId,
        cicSiteId: resolvedSites[index].cicSiteId,
        deviceSn: dto.deviceSn,
        deviceName: dto.deviceName,
        spaceName: dto.spaceName,
        pushTime: new Date(dto.pushTime),
        locationType: dto.locationType,
        metadata: dto.metadata,
      };
    });

    await this.deviceModel.bulkCreate(resolvedDtos, {
      updateOnDuplicate: [
        'siteId',
        'cicSiteId',
        'deviceName',
        'spaceName',
        'pushTime',
        'locationType',
        'metadata',
      ],
    });
  }

  /**
   * Find a single Confined Space device by its deviceSn.
   */
  async findByDeviceSn(deviceSn: string): Promise<ConfinedSpaceDevice | null> {
    return this.deviceModel.findOne({ where: { deviceSn } });
  }

  /**
   * Find multiple Confined Space devices by their deviceSn.
   */
  async findManyByDeviceSn(deviceSn: string[]): Promise<ConfinedSpaceDevice[]> {
    return this.deviceModel.findAll({ where: { deviceSn: deviceSn } });
  }

  /**
   * Validate that all deviceSns exist in the confined_space_devices table
   */
  async validateDeviceSns(deviceSns: string[]): Promise<void> {
    const existingDevices = await this.findManyByDeviceSn(deviceSns);
    const existingDeviceSnSet = new Set(existingDevices.map((d) => d.deviceSn));
    const missingDeviceSns = deviceSns.filter((sn) => !existingDeviceSnSet.has(sn));

    if (missingDeviceSns.length > 0) {
      throw new BadRequestException(
        `Confined Space device(s) with deviceSn(s) ${missingDeviceSns.join(', ')} do not exist`,
      );
    }
  }
}
