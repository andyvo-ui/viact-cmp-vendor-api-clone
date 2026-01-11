import { Injectable, BadRequestException, Logger, Inject } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { LockKeyDevice } from 'src/database/models/lock-key-device.model';
import { SitesService } from '../../sites/sites.service';
import { UpsertDeviceDto } from '../dto/upsert.device.param.dto';
import { LocationType } from '../enums/location-type.enum';

/**
 * Service for managing Lock & Key device data
 * 19.1HW-ELK-001 Push devices data
 */
@Injectable()
export class LockKeyDevicesService {
  private readonly logger = new Logger(LockKeyDevicesService.name);

  constructor(
    @InjectModel(LockKeyDevice)
    private readonly deviceModel: typeof LockKeyDevice,
    private readonly sitesService: SitesService,
  ) {}

  /**
   * Validate location metadata based on locationType
   * - locationType 1 (GPS): longitude and latitude are required
   * - locationType 2 (Floor Plan): planX and planY are required
   */
  private validateLocationMetadata(dto: UpsertDeviceDto): void {
    const { locationType, metadata, deviceSn } = dto;

    if (!metadata) {
      throw new BadRequestException(
        `Device ${deviceSn}: metadata is required for location information`,
      );
    }

    if (locationType === LocationType.GPS) {
      if (metadata.longitude === undefined || metadata.longitude === null) {
        throw new BadRequestException(
          `Device ${deviceSn}: longitude is required when locationType is 1 (GPS positioning)`,
        );
      }
      if (metadata.latitude === undefined || metadata.latitude === null) {
        throw new BadRequestException(
          `Device ${deviceSn}: latitude is required when locationType is 1 (GPS positioning)`,
        );
      }
    }

    if (locationType === LocationType.FLOOR_PLAN) {
      if (!metadata.planX) {
        throw new BadRequestException(
          `Device ${deviceSn}: planX is required when locationType is 2 (Floor plan positioning)`,
        );
      }
      if (!metadata.planY) {
        throw new BadRequestException(
          `Device ${deviceSn}: planY is required when locationType is 2 (Floor plan positioning)`,
        );
      }
    }
  }

  /**
   * Batch upsert Lock & Key devices using bulkInsert for better performance
   * Uses batch resolveOrganizationIds to minimize database queries
   */
  async upsertDevices(dtos: UpsertDeviceDto[]): Promise<void> {
    if (!Array.isArray(dtos) || dtos.length === 0) {
      throw new BadRequestException('Request body must be a non-empty array of devices');
    }

    dtos.forEach((dto) => this.validateLocationMetadata(dto));

    const resolvedSites = await this.sitesService.batchResolveSiteIds(
      dtos.map((dto) => ({ siteId: dto.siteId, cicSiteId: dto.cicSiteId })),
    );

    const resolvedDtos = dtos.map((dto, index) => {
      return {
        siteId: resolvedSites[index].siteId,
        cicSiteId: resolvedSites[index].cicSiteId,
        deviceSn: dto.deviceSn,
        deviceName: dto.deviceName,
        lockType: dto.lockType,
        blnState: dto.blnState,
        locationType: dto.locationType,
        metadata: dto.metadata,
      };
    });

    await this.deviceModel.bulkCreate(resolvedDtos, {
      updateOnDuplicate: [
        'siteId',
        'cicSiteId',
        'deviceName',
        'lockType',
        'blnState',
        'locationType',
        'metadata',
      ],
    });
  }

  /**
   * Find a single Lock & Key device by its deviceSn.
   */
  async findByDeviceSn(deviceSn: string): Promise<LockKeyDevice | null> {
    return this.deviceModel.findOne({ where: { deviceSn } });
  }

  /**
   * Find multiple Lock & Key devices by their deviceSn.
   */
  async findManyByDeviceSn(deviceSn: string[]): Promise<LockKeyDevice[]> {
    return this.deviceModel.findAll({ where: { deviceSn: deviceSn } });
  }

  /**
   * Validate that all deviceSns exist in the lock_key_devices table
   */
  async validateDeviceSns(deviceSns: string[]): Promise<void> {
    const existingDevices = await this.findManyByDeviceSn(deviceSns);
    const existingDeviceSnSet = new Set(existingDevices.map((d) => d.deviceSn));
    const missingDeviceSns = deviceSns.filter((sn) => !existingDeviceSnSet.has(sn));

    if (missingDeviceSns.length > 0) {
      throw new BadRequestException(
        `Lock & Key device(s) with deviceSn(s) ${missingDeviceSns.join(', ')} do not exist`,
      );
    }
  }
}
