import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { TowerCraneDevice } from 'src/database/models/tower-crane-device.model';
import { OrganizationsService } from '../../organizations/organizations.service';
import { PushTowerCraneDeviceDto } from '../dto/push.tower-crane-device.param.dto';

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
    private readonly organizationsService: OrganizationsService,
  ) {}

  private async resolveOrganizationIds(
    dto: PushTowerCraneDeviceDto,
  ): Promise<{ siteId: string; cicSiteId?: number }> {
    const org = await this.organizationsService.findOne(dto.siteId);

    if (dto.cicSiteId && org.cicSiteId && org.cicSiteId !== dto.cicSiteId) {
      throw new BadRequestException(
        `Provided cicSiteId '${dto.cicSiteId}' does not match organization '${dto.siteId}'`,
      );
    }

    return { siteId: org.siteId, cicSiteId: dto.cicSiteId ?? org.cicSiteId };
  }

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

    // Preload organizations for siteId validation and mapping
    let siteIdOrganizations: any[] = [];
    // Validate all siteIds exist using a single query
    if (uniqueSiteIds.length > 0) {
      siteIdOrganizations = await this.organizationsService.findManyBySiteIds(uniqueSiteIds);
      const existingSiteIdSet = new Set(siteIdOrganizations.map((org) => org.siteId));
      const invalidSiteIds = uniqueSiteIds.filter((siteId) => !existingSiteIdSet.has(siteId));

      if (invalidSiteIds.length > 0) {
        throw new BadRequestException(
          `Invalid siteId(s): ${invalidSiteIds.join(
            ', ',
          )}. Please ensure all siteIds exist in the organizations table.`,
        );
      }
    }

    // Preload organizations for cicSiteId validation and mapping
    let cicSiteIdOrganizations: any[] = [];
    // Validate all cicSiteIds exist using a single query
    if (uniqueCicSiteIds.length > 0) {
      cicSiteIdOrganizations =
        await this.organizationsService.findManyByCicSiteIds(uniqueCicSiteIds);
      const existingCicSiteIdSet = new Set(
        cicSiteIdOrganizations
          .map((org) => org.cicSiteId)
          .filter((id): id is number => id !== null && id !== undefined),
      );
      const invalidCicSiteIds = uniqueCicSiteIds.filter((id) => !existingCicSiteIdSet.has(id));

      if (invalidCicSiteIds.length > 0) {
        throw new BadRequestException(
          `Invalid cicSiteId(s): ${invalidCicSiteIds.join(
            ', ',
          )}. Please ensure all cicSiteIds exist in the organizations table.`,
        );
      }
    }

    // Prepare payloads for bulk upsert
    const payloads: Partial<TowerCraneDevice>[] = dtos.map((dto) => {
      const pushTime = new Date(dto.pushTime);
      if (isNaN(pushTime.getTime())) {
        throw new BadRequestException('Invalid pushTime format. Must be ISO 8601');
      }

      return {
        siteId: dto.siteId,
        cicSiteId: dto.cicSiteId,
        deviceSn: dto.deviceSn,
        deviceName: dto.deviceName,
        machineId: dto.machineId,
        machineType: dto.machineType,
        pushTime,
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
