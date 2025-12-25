import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { TowerCraneDevice } from 'src/database/models/tower-crane-device.model';
import { PushTowerCraneDeviceDto } from '../dto/push.tower-crane-device.param.dto';
import { SitesService } from 'src/modules/sites/sites.service';

/**
 * Service for managing Tower Crane device data
 * Reuses the AI Monitoring device model and DTOs but scoped to Tower Crane endpoints.
 */
@Injectable()
export class TowerCraneDevicesService {
  private readonly logger = new Logger(TowerCraneDevicesService.name);
  constructor(
    @InjectModel(TowerCraneDevice)
    private readonly towerCraneDeviceModel: typeof TowerCraneDevice,
    private readonly sitesService: SitesService,
  ) {}

  async upsertDevices(dtos: PushTowerCraneDeviceDto[]): Promise<TowerCraneDevice[]> {
    if (!Array.isArray(dtos) || dtos.length === 0) {
      throw new BadRequestException('Request body must be a non-empty array of devices');
    }

    const uniqueSiteIds = [...new Set(dtos.map((dto) => dto.siteId))];
    const uniqueCicSiteIds = [
      ...new Set(
        dtos
          .map((dto) => dto.cicSiteId)
          .filter((id): id is number => id !== undefined && id !== null),
      ),
    ];

    // Validate all siteIds exist in the database
    if (uniqueSiteIds.length > 0) {
      await this.sitesService.validateSiteIds(uniqueSiteIds);
    }

    // Validate all cicSiteIds exist in the database if provided (reusing SitesService)
    if (uniqueCicSiteIds.length > 0) {
      await this.sitesService.validateCicSiteIds(uniqueCicSiteIds);
    }

    const [siteIds, cicSiteIds] = await this.sitesService.batchResolveSiteIds(
      dtos.map((dto) => ({ siteId: dto.siteId, cicSiteId: dto.cicSiteId })),
    );

    // Prepare payloads for bulk upsert
    const payloads: Partial<TowerCraneDevice>[] = dtos.map((dto, index) => {
      return {
        siteId: siteIds[index],
        cicSiteId: cicSiteIds[index],
        deviceSn: dto.deviceSn,
        deviceName: dto.deviceName,
        machineId: dto.machineId,
        machineType: dto.machineType,
        pushTime: new Date(dto.pushTime),
        metadata: dto.metadata,
      };
    });

    try {
      // Use bulkCreate with updateOnDuplicate to upsert all devices in a single operation
      const devices = await this.towerCraneDeviceModel.bulkCreate(payloads, {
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
      return devices;
    } catch (error: any) {
      this.logger.error(`Failed to bulk upsert Tower Crane devices: ${error?.message ?? error}`);
      throw new BadRequestException('Failed to upsert Tower Crane devices');
    }
  }

  /**
   * Find a single Tower Crane device by its deviceSn.
   */
  async findByDeviceSn(deviceSn: string): Promise<TowerCraneDevice | null> {
    return this.towerCraneDeviceModel.findOne({ where: { deviceSn } });
  }

  /**
   * Find multiple Tower Crane devices by their deviceSn.
   */
  async findManyByDeviceSn(deviceSn: string[]): Promise<TowerCraneDevice[]> {
    return this.towerCraneDeviceModel.findAll({ where: { deviceSn: deviceSn } });
  }

  /**
   * Validate that all deviceSns exist in the tower_crane_devices table
   */
  async validateDeviceSns(deviceSns: string[]): Promise<void> {
    const existingDevices = await this.findManyByDeviceSn(deviceSns);
    const existingDeviceSnSet = new Set(existingDevices.map((d) => d.deviceSn));
    const missingDeviceSns = deviceSns.filter((sn) => !existingDeviceSnSet.has(sn));

    if (missingDeviceSns.length > 0) {
      throw new BadRequestException(
        `Tower Crane device(s) with deviceSn(s) ${missingDeviceSns.join(', ')} do not exist`,
      );
    }
  }
}
