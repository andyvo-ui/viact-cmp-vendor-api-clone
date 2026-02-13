import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { DeviceLatestMeasurement } from 'src/database/models/device-latest-measurement.model';
import {
  CATEGORY_4S_IOT_DEVICE,
  Category4SIotDeviceType,
} from 'src/common/constants/category4s.constant';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';
import { GetMapDevicesQueryDto } from '../dto/get-map-devices-query.dto';
import { MapDeviceDto } from '../dto/map-device.dto';
import { MapDeviceLocationDto } from '../dto/map-device-location.dto';
import { AiMonitoringDevicesService } from 'src/modules/ai-monitoring/services/ai-monitoring-devices.service';
import { ConfinedSpaceDevicesService } from 'src/modules/confined-space-monitoring/services/confined-space-devices.service';
import { LockKeyDevicesService } from 'src/modules/lock-key-system/services/lock-key-devices.service';
import { ScaffoldCouplerDevicesService } from 'src/modules/scaffold-coupler-monitoring/services/scaffold-coupler-devices.service';
import { SmartMonitoringDevicesService } from 'src/modules/smart-monitoring/services/smart-monitoring-devices.service';
import { TowerCraneDevicesService } from 'src/modules/tower-crane/services/tower-crane-devices.service';
import { MobilePlantDevicesService } from 'src/modules/mobile-plant/services/mobile-plant-devices.service';
import { MewpDevicesService } from 'src/modules/mewp-sgd/services/mewp-devices.service';
import { DigitalTrackingDevicesService } from 'src/modules/digital-tracking/services/digital-tracking-devices.service';
import { UnifiedDevicesService } from './unified-devices.service';
import { SmartMonitoringDevice } from 'src/database/models/smart-monitoring-device.model';
import { AiMonitoringDevice } from 'src/database/models/ai-monitoring-device.model';
import { ConfinedSpaceDevice } from 'src/database/models/confined-space-device.model';
import { LockKeyDevice } from 'src/database/models/lock-key-device.model';
import { ScaffoldCouplerDevice } from 'src/database/models/scaffold-coupler-device.model';
import { TowerCraneDevice } from 'src/database/models/tower-crane-device.model';
import { MobilePlantDevice } from 'src/database/models/mobile-plant-device.model';
import { MewpDevice } from 'src/database/models/mewp-device.model';
import { UnifiedDevice } from 'src/database/models/unified-device.model';

type DeviceKey = string;

interface DeviceIdentity {
  id: number;
  siteId: string;
  cicSiteId?: number;
  deviceSn: string;
  deviceName: string;
  category4S: string;
  metadata?: unknown;
  locationDesc?: string;
  updatedAt: Date;
}

@Injectable()
export class MapDevicesService {
  constructor(
    @InjectModel(DeviceLatestMeasurement)
    private readonly deviceLatestMeasurementModel: typeof DeviceLatestMeasurement,
    @InjectModel(SmartMonitoringDevice)
    private readonly smartMonitoringDeviceModel: typeof SmartMonitoringDevice,
    @InjectModel(AiMonitoringDevice)
    private readonly aiMonitoringDeviceModel: typeof AiMonitoringDevice,
    @InjectModel(ConfinedSpaceDevice)
    private readonly confinedSpaceDeviceModel: typeof ConfinedSpaceDevice,
    @InjectModel(LockKeyDevice)
    private readonly lockKeyDeviceModel: typeof LockKeyDevice,
    @InjectModel(ScaffoldCouplerDevice)
    private readonly scaffoldCouplerDeviceModel: typeof ScaffoldCouplerDevice,
    @InjectModel(TowerCraneDevice)
    private readonly towerCraneDeviceModel: typeof TowerCraneDevice,
    @InjectModel(MobilePlantDevice)
    private readonly mobilePlantDeviceModel: typeof MobilePlantDevice,
    @InjectModel(MewpDevice)
    private readonly mewpDeviceModel: typeof MewpDevice,
    @InjectModel(UnifiedDevice)
    private readonly unifiedDeviceModel: typeof UnifiedDevice,
    private readonly aiMonitoringDevicesService: AiMonitoringDevicesService,
    private readonly confinedSpaceDevicesService: ConfinedSpaceDevicesService,
    private readonly lockKeyDevicesService: LockKeyDevicesService,
    private readonly scaffoldCouplerDevicesService: ScaffoldCouplerDevicesService,
    private readonly smartMonitoringDevicesService: SmartMonitoringDevicesService,
    private readonly towerCraneDevicesService: TowerCraneDevicesService,
    private readonly mobilePlantDevicesService: MobilePlantDevicesService,
    private readonly mewpDevicesService: MewpDevicesService,
    private readonly digitalTrackingDevicesService: DigitalTrackingDevicesService,
    private readonly unifiedDevicesService: UnifiedDevicesService,
  ) { }

  async getMapDevices(
    user: AuthUserType,
    query: GetMapDevicesQueryDto,
  ): Promise<MapDeviceDto[]> {
    const siteId = user.siteId;
    const cicSiteId = user.cicSiteId;

    if (!siteId && !cicSiteId) {
      throw new BadRequestException('User must have siteId or cicSiteId');
    }

    const { category4SList, onlineStatus } = query;

    const allowedCategories = new Set<string>(
      Object.values(CATEGORY_4S_IOT_DEVICE),
    );

    const categoriesToQuery: Category4SIotDeviceType[] =
      category4SList && category4SList.length > 0
        ? (category4SList.filter((item) =>
          allowedCategories.has(item),
        ) as Category4SIotDeviceType[])
        : (Array.from(
          allowedCategories,
        ) as Category4SIotDeviceType[]);

    const identitiesByKey =
      await this.loadAllDeviceIdentitiesBySite(
        categoriesToQuery,
        siteId,
        cicSiteId,
      );

    if (identitiesByKey.size === 0) {
      return [];
    }

    const allDeviceSns = Array.from(
      new Set(
        Array.from(identitiesByKey.values()).map(
          (identity) => identity.deviceSn,
        ),
      ),
    );

    const measurementBaseWhere: any = {
      deviceSn: { [Op.in]: allDeviceSns },
    };

    if (siteId) {
      measurementBaseWhere.siteId = siteId;
    } else if (cicSiteId) {
      measurementBaseWhere.cicSiteId = cicSiteId;
    }

    if (categoriesToQuery.length > 0) {
      measurementBaseWhere.category4S = {
        [Op.in]: categoriesToQuery,
      };
    }

    const locationWhere = {
      ...measurementBaseWhere,
      measurementType: 'location',
    };

    const onlineStatusWhere: any = {
      ...measurementBaseWhere,
      measurementType: 'onlineStatus',
    };

    if (onlineStatus) {
      onlineStatusWhere.value = onlineStatus;
    }

    const [locationRows, onlineStatusRows] = await Promise.all([
      this.deviceLatestMeasurementModel.findAll({
        where: locationWhere,
      }),
      this.deviceLatestMeasurementModel.findAll({
        where: onlineStatusWhere,
      }),
    ]);

    const locationByKey = new Map<
      DeviceKey,
      DeviceLatestMeasurement
    >();
    for (const row of locationRows) {
      const key = this.buildDeviceKey(
        row.category4S,
        row.deviceSn,
      );
      locationByKey.set(key, row);
    }

    const onlineStatusByKey = new Map<
      DeviceKey,
      DeviceLatestMeasurement
    >();
    for (const row of onlineStatusRows) {
      const key = this.buildDeviceKey(
        row.category4S,
        row.deviceSn,
      );
      onlineStatusByKey.set(key, row);
    }

    const result: MapDeviceDto[] = [];

    for (const [key, identity] of identitiesByKey.entries()) {

      const locationRow = locationByKey.get(key);
      const onlineStatusRow = onlineStatusByKey.get(key);

      const location = this.buildLocation(identity, locationRow);

      // if (onlineStatus && !onlineStatusRow) {
      //   continue;
      // }

      // if (hasLocation === true && !location.coordinates) {
      //   continue;
      // }

      const dto: MapDeviceDto = {
        id: String(identity.id),
        name: identity.deviceName,
        category4S: identity.category4S,
        siteId: identity.siteId,
        location,
        deviceSn: identity.deviceSn,
        onlineStatus: onlineStatusRow ? String(onlineStatusRow.value) : undefined,
      };

      result.push(dto);
    }

    return result;
  }

  private buildDeviceKey(category4S: string, deviceSn: string): DeviceKey {
    return `${category4S}|${deviceSn}`;
  }

  private async loadAllDeviceIdentitiesBySite(
    categories: Category4SIotDeviceType[],
    siteId?: string,
    cicSiteId?: number,
  ): Promise<Map<DeviceKey, DeviceIdentity>> {
    const identitiesByKey = new Map<DeviceKey, DeviceIdentity>();

    const promises: Promise<void>[] = [];

    for (const category of categories) {
      const where: any = {};
      if (siteId) {
        where.siteId = siteId;
      } else if (cicSiteId) {
        where.cicSiteId = cicSiteId;
      }

      switch (category) {
        case CATEGORY_4S_IOT_DEVICE.SMART_MONITORING_DEVICE:
          promises.push(
            (async () => {
              const devices =
                await this.smartMonitoringDeviceModel.findAll({
                  where,
                  attributes: [
                    'id',
                    'siteId',
                    'cicSiteId',
                    'deviceSn',
                    'deviceName',
                    'metadata',
                    'updatedAt',
                  ],
                });
              for (const device of devices) {
                const key = this.buildDeviceKey(
                  category,
                  device.deviceSn,
                );
                identitiesByKey.set(key, {
                  id: device.id,
                  siteId: device.siteId,
                  cicSiteId: device.cicSiteId,
                  deviceSn: device.deviceSn,
                  deviceName: device.deviceName,
                  category4S: category,
                  metadata: device.metadata,
                  updatedAt: device.updatedAt,
                });
              }
            })(),
          );
          break;
        case CATEGORY_4S_IOT_DEVICE.AI_MONITORING:
          promises.push(
            (async () => {
              const devices =
                await this.aiMonitoringDeviceModel.findAll({
                  where,
                  attributes: [
                    'id',
                    'siteId',
                    'cicSiteId',
                    'deviceSn',
                    'deviceName',
                    'metadata',
                    'updatedAt',
                  ],
                  raw: true,
                });
              for (const device of devices) {
                const key = this.buildDeviceKey(
                  category,
                  device.deviceSn,
                );
                identitiesByKey.set(key, {
                  id: device.id,
                  siteId: device.siteId,
                  cicSiteId: device.cicSiteId,
                  deviceSn: device.deviceSn,
                  deviceName: device.deviceName,
                  category4S: category,
                  metadata: device.metadata,
                  updatedAt: device.updatedAt,
                });
              }
            })(),
          );
          break;
        case CATEGORY_4S_IOT_DEVICE.CONFINED_SPACE:
          promises.push(
            (async () => {
              const devices =
                await this.confinedSpaceDeviceModel.findAll({
                  where,
                  attributes: [
                    'id',
                    'siteId',
                    'cicSiteId',
                    'deviceSn',
                    'deviceName',
                    'metadata',
                    'updatedAt',
                  ],
                });
              for (const device of devices) {
                const key = this.buildDeviceKey(
                  category,
                  device.deviceSn,
                );
                identitiesByKey.set(key, {
                  id: device.id,
                  siteId: device.siteId,
                  cicSiteId: device.cicSiteId,
                  deviceSn: device.deviceSn,
                  deviceName: device.deviceName,
                  category4S: category,
                  metadata: device.metadata,
                  updatedAt: device.updatedAt,
                });
              }
            })(),
          );
          break;
        case CATEGORY_4S_IOT_DEVICE.LOCK_KEY:
          promises.push(
            (async () => {
              const devices =
                await this.lockKeyDeviceModel.findAll({
                  where,
                  attributes: [
                    'id',
                    'siteId',
                    'cicSiteId',
                    'deviceSn',
                    'deviceName',
                    'metadata',
                    'updatedAt',
                  ],
                });
              for (const device of devices) {
                const key = this.buildDeviceKey(
                  category,
                  device.deviceSn,
                );
                identitiesByKey.set(key, {
                  id: device.id,
                  siteId: device.siteId,
                  cicSiteId: device.cicSiteId,
                  deviceSn: device.deviceSn,
                  deviceName: device.deviceName,
                  category4S: category,
                  metadata: device.metadata,
                  updatedAt: device.updatedAt,
                });
              }
            })(),
          );
          break;
        case CATEGORY_4S_IOT_DEVICE.SCAFFOLD_COUPLER:
          promises.push(
            (async () => {
              const devices =
                await this.scaffoldCouplerDeviceModel.findAll({
                  where,
                  attributes: [
                    'id',
                    'siteId',
                    'cicSiteId',
                    'deviceSn',
                    'deviceName',
                    'locationDesc',
                    'updatedAt',
                  ],
                });
              for (const device of devices as any[]) {
                const key = this.buildDeviceKey(
                  category,
                  device.deviceSn,
                );
                identitiesByKey.set(key, {
                  id: device.id,
                  siteId: device.siteId,
                  cicSiteId: device.cicSiteId,
                  deviceSn: device.deviceSn,
                  deviceName: device.deviceName,
                  category4S: category,
                  metadata: undefined,
                  locationDesc: device.locationDesc,
                  updatedAt: device.updatedAt,
                });
              }
            })(),
          );
          break;
        case CATEGORY_4S_IOT_DEVICE.TOWER_CRANE:
          promises.push(
            (async () => {
              const devices =
                await this.towerCraneDeviceModel.findAll({
                  where,
                  attributes: [
                    'id',
                    'siteId',
                    'cicSiteId',
                    'deviceSn',
                    'deviceName',
                    'metadata',
                    'updatedAt',
                  ],
                });
              for (const device of devices) {
                const key = this.buildDeviceKey(
                  category,
                  device.deviceSn,
                );
                identitiesByKey.set(key, {
                  id: device.id,
                  siteId: device.siteId,
                  cicSiteId: device.cicSiteId,
                  deviceSn: device.deviceSn,
                  deviceName: device.deviceName,
                  category4S: category,
                  metadata: device.metadata,
                  updatedAt: device.updatedAt,
                });
              }
            })(),
          );
          break;
        case CATEGORY_4S_IOT_DEVICE.MOBILE_PLANT_OPERATION:
          promises.push(
            (async () => {
              const devices =
                await this.mobilePlantDeviceModel.findAll({
                  where,
                  attributes: [
                    'id',
                    'siteId',
                    'cicSiteId',
                    'deviceSn',
                    'deviceName',
                    'metadata',
                    'updatedAt',
                  ],
                });
              for (const device of devices) {
                const key = this.buildDeviceKey(
                  category,
                  device.deviceSn,
                );
                identitiesByKey.set(key, {
                  id: device.id,
                  siteId: device.siteId,
                  cicSiteId: device.cicSiteId,
                  deviceSn: device.deviceSn,
                  deviceName: device.deviceName,
                  category4S: category,
                  metadata: device.metadata,
                  updatedAt: device.updatedAt,
                });
              }
            })(),
          );
          break;
        case CATEGORY_4S_IOT_DEVICE.MEWP:
          promises.push(
            (async () => {
              const devices = await this.mewpDeviceModel.findAll({
                where,
                attributes: [
                  'id',
                  'siteId',
                  'cicSiteId',
                  'deviceSn',
                  'deviceName',
                  'metadata',
                  'updatedAt',
                ],
              });
              for (const device of devices) {
                const key = this.buildDeviceKey(
                  category,
                  device.deviceSn,
                );
                identitiesByKey.set(key, {
                  id: device.id,
                  siteId: device.siteId,
                  cicSiteId: device.cicSiteId,
                  deviceSn: device.deviceSn,
                  deviceName: device.deviceName,
                  category4S: category,
                  metadata: device.metadata,
                  updatedAt: device.updatedAt,
                });
              }
            })(),
          );
          break;
        case CATEGORY_4S_IOT_DEVICE.OTHERS:
          promises.push(
            (async () => {
              const devices =
                await this.unifiedDeviceModel.findAll({
                  where,
                  attributes: [
                    'id',
                    'siteId',
                    'cicSiteId',
                    'deviceSn',
                    'deviceName',
                    'metadata',
                    'updatedAt',
                  ],
                });
              for (const device of devices) {
                const key = this.buildDeviceKey(
                  category,
                  device.deviceSn,
                );
                identitiesByKey.set(key, {
                  id: device.id,
                  siteId: device.siteId,
                  cicSiteId: device.cicSiteId,
                  deviceSn: device.deviceSn,
                  deviceName: device.deviceName,
                  category4S: category,
                  metadata: device.metadata,
                  updatedAt: device.updatedAt,
                });
              }
            })(),
          );
          break;
        default:
          break;
      }
    }

    await Promise.all(promises);

    return identitiesByKey;
  }

  private buildLocation(
    identity: DeviceIdentity,
    locationRow?: DeviceLatestMeasurement,
  ): MapDeviceLocationDto {
    const location = new MapDeviceLocationDto();
    location.siteId = identity.siteId;

    const baseMetadata = (identity.metadata ?? {}) as any;

    const longitudeStr = baseMetadata.longitude;
    const latitudeStr = baseMetadata.latitude;

    if (longitudeStr && latitudeStr) {
      const longitude = parseFloat(longitudeStr);
      const latitude = parseFloat(latitudeStr);

      if (!isNaN(longitude) && !isNaN(latitude) && latitude > 0 && longitude > 0) {
        location.coordinates = {
          longitude,
          latitude,
        };
      }
    }

    const planXStr = baseMetadata.planX;
    const planYStr = baseMetadata.planY;
    if (planXStr && planYStr) {
      const x = parseFloat(planXStr);
      const y = parseFloat(planYStr);

      if (!isNaN(x) && !isNaN(y)) {
        location.planPosition = { x, y };
      }
    }

    if (typeof baseMetadata.zoneId === 'string') {
      location.zoneId = baseMetadata.zoneId;
    }

    if (typeof baseMetadata.locationDesc === 'string') {
      location.zoneName = baseMetadata.locationDesc;
    } else if (identity.locationDesc) {
      location.zoneName = identity.locationDesc;
    }

    if (!locationRow) {
      return location;
    }

    const shouldOverride =
      !!identity.updatedAt &&
      !!locationRow.createdAt &&
      locationRow.createdAt > identity.updatedAt;

    if (!shouldOverride) {
      return location;
    }

    if (typeof locationRow.value === 'string') {
      const parts = locationRow.value.split(',');
      if (parts.length === 2) {
        const latitude = parseFloat(parts[0]);
        const longitude = parseFloat(parts[1]);

        if (!isNaN(latitude) && !isNaN(longitude)) {
          location.coordinates = {
            longitude,
            latitude,
          };
        }
      }
    }

    const measurementMetadata = locationRow.metadata as any;
    if (measurementMetadata && typeof measurementMetadata.zoneId === 'string') {
      location.zoneId = measurementMetadata.zoneId;
    }
    if (measurementMetadata && typeof measurementMetadata.zoneName === 'string') {
      location.zoneName = measurementMetadata.zoneName;
    }

    return location;
  }

  private matchesKeyword(identity: DeviceIdentity, keyword: string): boolean {
    const normalized = keyword.trim().toLowerCase();
    if (!normalized) {
      return true;
    }

    const name = identity.deviceName.toLowerCase();
    const deviceSn = identity.deviceSn.toLowerCase();

    return (
      name.includes(normalized) ||
      deviceSn.includes(normalized) ||
      String(identity.id).toLowerCase().includes(normalized)
    );
  }
}

