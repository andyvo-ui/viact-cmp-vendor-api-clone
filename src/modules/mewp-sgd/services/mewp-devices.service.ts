import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op, Sequelize } from 'sequelize';
import { MewpDevice } from 'src/database/models/mewp-device.model';
import { SitesService } from 'src/modules/sites/sites.service';
import { PushMewpDeviceDto } from '../dto/push.mewp-device.param.dto';
import { GetMewpDevicesDto } from '../dto/get-mewp-devices.dto';
import { PaginationResponseDto } from 'src/common/dto/pagination.response.dto';
import { MewpDeviceResponseDto } from '../dto/mewp-device.response.dto';

@Injectable()
export class MewpDevicesService {
  private readonly logger = new Logger(MewpDevicesService.name);

  constructor(
    @InjectModel(MewpDevice)
    private readonly mewpDeviceModel: typeof MewpDevice,
    private readonly sitesService: SitesService,
  ) { }

  async upsertDevices(dtos: PushMewpDeviceDto[]): Promise<MewpDevice[]> {
    if (!Array.isArray(dtos) || dtos.length === 0) {
      throw new BadRequestException('Request body must be a non-empty array of devices');
    }

    const resolvedSites = await this.sitesService.batchResolveSiteIds(
      dtos.map((dto) => ({ siteId: dto.siteId, cicSiteId: dto.cicSiteId })),
    );

    const payloads: Partial<MewpDevice>[] = dtos.map((dto, index) => ({
      ...dto,
      siteId: resolvedSites[index].siteId,
      cicSiteId: resolvedSites[index].cicSiteId,
      pushTime: new Date(dto.pushTime),
    }));

    return this.mewpDeviceModel.bulkCreate(payloads, {
      updateOnDuplicate: [
        'deviceSn',
        'siteId',
        'deviceName',
        'pushTime',
        'metadata',
      ],
    });
  }

  async findByDeviceSn(deviceSn: string): Promise<MewpDevice | null> {
    return this.mewpDeviceModel.findOne({ where: { deviceSn } });
  }

  /**
   * Find multiple MEWP devices by their deviceSn.
   * @param options.fields - When provided, only these attributes are selected (e.g. ['deviceSn'] for duplicate checks).
   */
  async findManyByDeviceSn(
    deviceSn: string[],
    options?: { fields?: string[] },
  ): Promise<MewpDevice[]> {
    const attributes = options?.fields?.length ? options.fields : undefined;
    return this.mewpDeviceModel.findAll({
      where: { deviceSn },
      ...(attributes && { attributes }),
    });
  }

  async findAll(
    query: GetMewpDevicesDto,
    siteId: string,
  ): Promise<PaginationResponseDto<MewpDeviceResponseDto>> {
    const { page = 1, limit = 10, keyword } = query;
    const offset = (page - 1) * limit;

    const where: any = { siteId };
    let order: any[] = [];

    if (keyword) {
      const trimmedKeyword = keyword.trim();
      if (trimmedKeyword) {
        const escapedKeyword = trimmedKeyword.replace(/%/g, '\\%').replace(/_/g, '\\_');
        const sequelize = this.mewpDeviceModel.sequelize;
        const escapedJsonKeyword =
          sequelize?.escape(`%${escapedKeyword}%`) ||
          `'%${escapedKeyword.replace(/'/g, "''")}%'`;
        where[Op.or] = [
          { deviceName: { [Op.like]: `%${escapedKeyword}%` } },
          { deviceSn: { [Op.like]: `%${escapedKeyword}%` } },
          Sequelize.literal(
            `JSON_SEARCH(metadata, 'one', ${escapedJsonKeyword}, NULL, '$.*') IS NOT NULL`,
          ),
        ];
      }
    }

    if (query.sortBy) {
      const sortOrder = query.sortOrder || 'DESC';
      order.push([query.sortBy, sortOrder]);
    }

    const { rows, count } = await this.mewpDeviceModel.findAndCountAll({
      where,
      limit,
      offset,
      order,
    });

    return {
      code: 10000,
      msg: 'success',
      data: {
        data: rows,
        total: count,
        page,
        limit,
        totalPages: Math.ceil(count / limit),
      },
    };
  }
}
