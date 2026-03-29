import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { GasDevice } from 'src/database/models/gas-device.model';

@Injectable()
export class GasDevicesService {
  constructor(
    @InjectModel(GasDevice)
    private readonly gasDeviceModel: typeof GasDevice,
  ) {}

  async findAll(siteId: string): Promise<GasDevice[]> {
    return this.gasDeviceModel.findAll({
      where: {
        siteId,
      },
    });
  }

  async findOne(deviceId: string, siteId: string): Promise<GasDevice> {
    const device = await this.gasDeviceModel.findOne({
      where: {
        device_id: deviceId,
        siteId,
      },
    });

    if (!device) {
      throw new NotFoundException(`Gas device '${deviceId}' not found`);
    }

    return device;
  }
}
