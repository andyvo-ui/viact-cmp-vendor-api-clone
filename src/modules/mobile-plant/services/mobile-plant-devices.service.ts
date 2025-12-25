import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { MobilePlantDevice } from 'src/database/models/mobile-plant-device.model';
import { OrganizationsService } from '../../organizations/organizations.service';
import { SitesService } from 'src/modules/sites/sites.service';
import { PushMobilePlantDeviceDto } from '../dto/push.mobile-plant-device.param.dto';

/**
 * Service for managing Mobile Plant device data
 * Reuses the AI Monitoring device model and DTOs but scoped to Mobile Plant endpoints.
 */
@Injectable()
export class MobilePlantDevicesService {
  private readonly logger = new Logger(MobilePlantDevicesService.name);
  constructor(
    @InjectModel(MobilePlantDevice)
    private readonly mobilePlantDeviceModel: typeof MobilePlantDevice,
    private readonly organizationsService: OrganizationsService,
    private readonly sitesService: SitesService,
  ) {}

  async upsertDevices(dtos: PushMobilePlantDeviceDto[]): Promise<MobilePlantDevice[]> {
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
    if (uniqueSiteIds.length > 0) {
      await this.sitesService.validateSiteIds(uniqueSiteIds);
    }

    if (uniqueCicSiteIds.length > 0) {
      await this.sitesService.validateCicSiteIds(uniqueCicSiteIds);
    }

    // Prepare payloads for bulk upsert
    const payloads: Partial<MobilePlantDevice>[] = dtos.map((dto) => {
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
      const devices = await this.mobilePlantDeviceModel.bulkCreate(payloads, {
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
      this.logger.error(`Failed to bulk upsert Mobile Plant devices: ${error?.message ?? error}`);
      throw new BadRequestException('Failed to upsert Mobile Plant devices');
    }
  }

  /**
   * Find a single Mobile Plant device by its deviceSn.
   */
  async findByDeviceSn(deviceSn: string): Promise<MobilePlantDevice | null> {
    return this.mobilePlantDeviceModel.findOne({ where: { deviceSn } });
  }

  /**
   * Find multiple Mobile Plant devices by their deviceSn.
   */
  async findManyByDeviceSn(deviceSn: string[]): Promise<MobilePlantDevice[]> {
    return this.mobilePlantDeviceModel.findAll({ where: { deviceSn: deviceSn } });
  }

  /**
   * Validate that all deviceSns exist in the mobile_plant_devices table
   */
  async validateDeviceSns(deviceSns: string[]): Promise<void> {
    const existingDevices = await this.findManyByDeviceSn(deviceSns);
    const existingDeviceSnSet = new Set(existingDevices.map((d) => d.deviceSn));
    const missingDeviceSns = deviceSns.filter((sn) => !existingDeviceSnSet.has(sn));

    if (missingDeviceSns.length > 0) {
      throw new BadRequestException(
        `Mobile Plant device(s) with deviceSn(s) ${missingDeviceSns.join(', ')} do not exist`,
      );
    }
  }
}
