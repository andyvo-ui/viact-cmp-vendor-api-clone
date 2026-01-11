import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { ScaffoldCouplerDevice } from 'src/database/models/scaffold-coupler-device.model';
import { PushScaffoldCouplerDeviceDto } from '../dto/push.scaffold-coupler-device.param.dto';
import { SitesService } from '../../sites/sites.service';

@Injectable()
export class ScaffoldCouplerDevicesService {
  private readonly logger = new Logger(ScaffoldCouplerDevicesService.name);

  constructor(
    @InjectModel(ScaffoldCouplerDevice)
    private readonly scaffoldCouplerDeviceModel: typeof ScaffoldCouplerDevice,
    private readonly sitesService: SitesService,
  ) {}

  async upsertDevices(devices: PushScaffoldCouplerDeviceDto[]): Promise<void> {
    if (!Array.isArray(devices) || devices.length === 0) {
      throw new BadRequestException('Request body must be a non-empty array of devices');
    }

    const resolvedSites = await this.sitesService.batchResolveSiteIds(
      devices.map((dto) => ({ siteId: dto.siteId, cicSiteId: dto.cicSiteId })),
    );

    const records = devices.map((device, index) => ({
      siteId: resolvedSites[index].siteId,
      cicSiteId: resolvedSites[index].cicSiteId,
      deviceSn: device.deviceSn,
      deviceName: device.deviceName,
      expirationTime: device.expirationTime,
      deviceType: device.deviceType,
      direction: device.direction,
      locationDesc: device.locationDesc,
    }));

    await this.scaffoldCouplerDeviceModel.bulkCreate(records, {
      updateOnDuplicate: [
        'siteId',
        'cicSiteId',
        'deviceName',
        'expirationTime',
        'deviceType',
        'direction',
        'locationDesc',
      ],
    });
  }

  async findManyByDeviceSn(deviceSn: string[]): Promise<ScaffoldCouplerDevice[]> {
    return this.scaffoldCouplerDeviceModel.findAll({ where: { deviceSn } });
  }

  async validateDeviceSns(deviceSns: string[]): Promise<void> {
    const existingDevices = await this.findManyByDeviceSn(deviceSns);
    const existingDeviceSnSet = new Set(existingDevices.map((d) => d.deviceSn));
    const missingDeviceSns = deviceSns.filter((sn) => !existingDeviceSnSet.has(sn));
    if (missingDeviceSns.length > 0) {
      throw new BadRequestException(
        `Scaffold Coupler device(s) with deviceSn(s) ${missingDeviceSns.join(', ')} do not exist`,
      );
    }
  }
}
