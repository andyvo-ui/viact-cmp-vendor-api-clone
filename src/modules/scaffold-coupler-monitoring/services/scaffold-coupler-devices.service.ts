import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { ScaffoldCouplerDevice } from 'src/database/models/scaffold-coupler-device.model';
import { PushScaffoldCouplerDeviceDto } from '../dto/push.scaffold-coupler-device.param.dto';
import { OrganizationsService } from '../../organizations/organizations.service';

@Injectable()
export class ScaffoldCouplerDevicesService {
  constructor(
    @InjectModel(ScaffoldCouplerDevice)
    private readonly scaffoldCouplerDeviceModel: typeof ScaffoldCouplerDevice,
    private readonly organizationsService: OrganizationsService,
  ) {}

  async upsertDevices(devices: PushScaffoldCouplerDeviceDto[]): Promise<void> {
    if (!Array.isArray(devices) || devices.length === 0) {
      throw new BadRequestException('Request body must be a non-empty array of devices');
    }

    const resolvedOrgs = await this.organizationsService.batchResolveOrganizationIds(
      devices.map((dto) => ({ siteId: dto.siteId, cicSiteId: dto.cicSiteId })),
    );

    const records = devices.map((device, index) => ({
      siteId: resolvedOrgs[index].siteId,
      cicSiteId: resolvedOrgs[index].cicSiteId,
      deviceSn: device.deviceSn,
      deviceName: device.deviceName,
      deviceType: device.deviceType,
      direction: device.direction,
      locationDesc: device.locationDesc,
    }));

    await this.scaffoldCouplerDeviceModel.bulkCreate(records, {
      updateOnDuplicate: ['siteId', 'cicSiteId', 'deviceName', 'deviceType', 'direction', 'locationDesc'],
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


