import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { UnifiedDevice } from 'src/database/models/unified-device.model';
import { SitesService } from 'src/modules/sites/sites.service';
import { PushUnifiedDeviceDto } from '../dto/push.unified-device.param.dto';

@Injectable()
export class UnifiedDevicesService {
  private readonly logger = new Logger(UnifiedDevicesService.name);

  constructor(
    @InjectModel(UnifiedDevice)
    private readonly unifiedDeviceModel: typeof UnifiedDevice,
    private readonly sitesService: SitesService,
  ) { }

  async upsertDevices(dtos: PushUnifiedDeviceDto[]): Promise<UnifiedDevice[]> {
    if (!Array.isArray(dtos) || dtos.length === 0) {
      throw new BadRequestException('Request body must be a non-empty array of devices');
    }

    const resolvedSites = await this.sitesService.batchResolveSiteIds(
      dtos.map((dto) => ({ siteId: dto.siteId, cicSiteId: dto.cicSiteId })),
    );

    const payloads: Partial<UnifiedDevice>[] = dtos.map((dto, index) => ({
      ...dto,
      siteId: resolvedSites[index].siteId,
      cicSiteId: resolvedSites[index].cicSiteId,
      pushTime: new Date(dto.pushTime),
    }));

    return this.unifiedDeviceModel.bulkCreate(payloads, {
      updateOnDuplicate: [
        'deviceName',
        'pushTime',
        'metadata',
      ],
    });
  }

  async findByDeviceSn(deviceSn: string): Promise<UnifiedDevice | null> {
    return this.unifiedDeviceModel.findOne({ where: { deviceSn } });
  }
}
