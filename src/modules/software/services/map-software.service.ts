import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import {
  CATEGORY_4S_SOFTWARE,
  Category4SSoftwareType,
} from 'src/common/constants/category4s.constant';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';
import { EPermit } from 'src/database/models/e-permit.model';
import { DigitalTrackingDevice } from 'src/database/models/digital-tracking-device.model';
import { VrSafetyTrainingSession } from 'src/database/models/vr-safety-training-session.model';
import { GetMapDevicesQueryDto } from 'src/modules/devices/dto/get-map-devices-query.dto';
import { MapDeviceDto } from 'src/modules/devices/dto/map-device.dto';
import { MapDeviceLocationDto } from 'src/modules/devices/dto/map-device-location.dto';

@Injectable()
export class MapSoftwareService {
  constructor(
    @InjectModel(EPermit)
    private readonly ePermitModel: typeof EPermit,
    @InjectModel(DigitalTrackingDevice)
    private readonly digitalTrackingDeviceModel: typeof DigitalTrackingDevice,
    @InjectModel(VrSafetyTrainingSession)
    private readonly vrSafetyTrainingSessionModel: typeof VrSafetyTrainingSession,
  ) {}

  async getMapSoftware(
    user: AuthUserType,
    query: GetMapDevicesQueryDto,
  ): Promise<MapDeviceDto[]> {
    const siteId = user.siteId;
    const cicSiteId = user.cicSiteId;

    if (!siteId && !cicSiteId) {
      throw new BadRequestException('User must have siteId or cicSiteId');
    }

    const allowedCategories = new Set<string>(
      Object.values(CATEGORY_4S_SOFTWARE),
    );

    const categoriesToQuery: Category4SSoftwareType[] =
      query.category4SList && query.category4SList.length > 0
        ? (query.category4SList.filter((item) =>
            allowedCategories.has(item),
          ) as Category4SSoftwareType[])
        : (Array.from(allowedCategories) as Category4SSoftwareType[]);

    if (categoriesToQuery.length === 0) {
      return [];
    }

    const results: MapDeviceDto[] = [];

    const baseWhere: any = {};
    if (siteId) {
      baseWhere.siteId = siteId;
    } else if (cicSiteId) {
      baseWhere.cicSiteId = cicSiteId;
    }

    const keyword = query.keyword?.trim();
    const keywordLike = keyword
      ? `%${keyword.replace(/%/g, '\\%').replace(/_/g, '\\_')}%`
      : undefined;

    if (categoriesToQuery.includes(CATEGORY_4S_SOFTWARE.E_PERMIT)) {
      const ePermitWhere: any = { ...baseWhere };
      if (keywordLike) {
        ePermitWhere[Op.or] = [
          { epermitId: { [Op.iLike]: keywordLike } },
          { epermitName: { [Op.iLike]: keywordLike } },
        ];
      }
      if (query.onlineStatus !== undefined && query.onlineStatus !== '') {
        const statusNum = parseInt(query.onlineStatus, 10);
        if (!isNaN(statusNum)) {
          ePermitWhere.status = statusNum;
        }
      }
      const ePermits = await this.ePermitModel.findAll({
        where: ePermitWhere,
        attributes: ['id', 'siteId', 'cicSiteId', 'epermitId', 'epermitName', 'status', 'metadata'],
      });
      for (const row of ePermits) {
        const resolvedSiteId = row.siteId ?? String(row.cicSiteId);
        const location = this.buildLocationSoftware(resolvedSiteId, row.metadata);
        results.push({
          id: row.epermitId,
          name: row.epermitName,
          category4S: CATEGORY_4S_SOFTWARE.E_PERMIT,
          siteId: resolvedSiteId,
          location,
          deviceSn: row.epermitId,
          onlineStatus: String(row.status),
        });
      }
    }

    if (categoriesToQuery.includes(CATEGORY_4S_SOFTWARE.DIGITALISED_TRACKING_SYSTEM)) {
      const dtWhere: any = { ...baseWhere };
      if (keywordLike) {
        dtWhere[Op.or] = [
          { deviceSn: { [Op.iLike]: keywordLike } },
          { machineId: { [Op.iLike]: keywordLike } },
        ];
      }
      if (query.onlineStatus !== undefined && query.onlineStatus !== '') {
        const statusNum = parseInt(query.onlineStatus, 10);
        if (!isNaN(statusNum)) {
          dtWhere.status = statusNum;
        }
      }
      const dtDevices = await this.digitalTrackingDeviceModel.findAll({
        where: dtWhere,
        attributes: ['id', 'siteId', 'cicSiteId', 'deviceSn', 'machineId', 'status', 'metadata'],
      });
      for (const row of dtDevices) {
        const resolvedSiteId = row.siteId ?? String(row.cicSiteId);
        const location = this.buildLocationSoftware(resolvedSiteId, row.metadata);
        results.push({
          id: String(row.id),
          name: row.machineId ?? row.deviceSn,
          category4S: CATEGORY_4S_SOFTWARE.DIGITALISED_TRACKING_SYSTEM,
          siteId: resolvedSiteId,
          location,
          deviceSn: row.deviceSn,
          onlineStatus: String(row.status),
        });
      }
    }

    if (categoriesToQuery.includes(CATEGORY_4S_SOFTWARE.VR_TRAINING)) {
      const vrWhere: any = { ...baseWhere };
      if (keywordLike) {
        vrWhere[Op.or] = [
          { trainingId: { [Op.iLike]: keywordLike } },
          { trainingName: { [Op.iLike]: keywordLike } },
          { processorName: { [Op.iLike]: keywordLike } },
        ];
      }
      const vrSessions = await this.vrSafetyTrainingSessionModel.findAll({
        where: vrWhere,
        attributes: ['id', 'siteId', 'cicSiteId', 'trainingId', 'trainingName', 'metadata'],
      });
      for (const row of vrSessions) {
        const resolvedSiteId = row.siteId ?? String(row.cicSiteId);
        const location = this.buildLocationSoftware(resolvedSiteId, row.metadata);
        results.push({
          id: row.trainingId,
          name: row.trainingName,
          category4S: CATEGORY_4S_SOFTWARE.VR_TRAINING,
          siteId: resolvedSiteId,
          location,
        });
      }
    }

    if (query.hasLocation === true) {
      return results.filter((item) => this.locationHasPlace(item.location));
    }

    return results;
  }

  private buildLocationSoftware(
    siteId: string,
    metadata?: Record<string, any>,
  ): MapDeviceLocationDto {
    const location = new MapDeviceLocationDto();
    location.siteId = siteId;

    const meta = metadata ?? {};
    if (typeof meta.zoneId === 'string') {
      location.zoneId = meta.zoneId;
    }
    if (typeof meta.zoneName === 'string') {
      location.zoneName = meta.zoneName;
    }
    if (typeof meta.locationDesc === 'string') {
      location.zoneName = location.zoneName ?? meta.locationDesc;
    }
    const lng = meta.longitude;
    const lat = meta.latitude;
    if (lng != null && lat != null) {
      const longitude = parseFloat(String(lng));
      const latitude = parseFloat(String(lat));
      if (!isNaN(longitude) && !isNaN(latitude)) {
        location.coordinates = { longitude, latitude };
      }
    }
    const planX = meta.planX;
    const planY = meta.planY;
    if (planX != null && planY != null) {
      const x = parseFloat(String(planX));
      const y = parseFloat(String(planY));
      if (!isNaN(x) && !isNaN(y)) {
        location.planPosition = { x, y };
      }
    }

    return location;
  }

  private locationHasPlace(location: MapDeviceLocationDto): boolean {
    return !!(
      (location.coordinates != null) ||
      (location.planPosition != null) ||
      (location.zoneId != null && location.zoneId !== '') ||
      (location.zoneName != null && location.zoneName !== '')
    );
  }
}
