import { Injectable, BadRequestException, NotFoundException, Logger, Inject } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { DigitalTrackingDevice } from 'src/database/models/digital-tracking-device.model';
import { SitesService } from 'src/modules/sites/sites.service';
import { UpsertDigitalTrackingDeviceDto } from 'src/modules/digital-tracking/dto/upsert.digital-tracking-device.param.dto';
import { IMessageBroker } from 'src/common/interfaces/message-broker.interface';
import { QueryDigitalTrackingDeviceDto } from 'src/modules/digital-tracking/dto/query.digital-tracking-device.param.dto';

/**
 * Service for managing Digital Tracking System device data
 * 21.1SW-DTS-001 Push devices data
 */
@Injectable()
export class DigitalTrackingDevicesService {
  private readonly logger = new Logger(DigitalTrackingDevicesService.name);

  constructor(
    @InjectModel(DigitalTrackingDevice)
    private readonly deviceModel: typeof DigitalTrackingDevice,
    private readonly sitesService: SitesService,
    @Inject('MESSAGE_BROKER')
    private readonly messageBroker: IMessageBroker,
  ) { }

  /**
   * Batch upsert Digital Tracking System devices using bulkInsert for better performance.
   * Uses batch resolveOrganizationIds to minimize database queries.
   */
  async upsertDevices(dtos: UpsertDigitalTrackingDeviceDto[]): Promise<void> {
    if (!Array.isArray(dtos) || dtos.length === 0) {
      throw new BadRequestException('Request body must be a non-empty array of devices');
    }

    const resolvedSites = await this.sitesService.batchResolveSiteIds(
      dtos.map((dto) => ({ siteId: dto.siteId, cicSiteId: dto.cicSiteId })),
    );

    const resolvedDtos = dtos.map((dto, index) => {
      return {
        siteId: resolvedSites[index].siteId,
        cicSiteId: resolvedSites[index].cicSiteId,
        deviceSn: dto.deviceSn,
        machineId: dto.machineId,
        machineType: dto.machineType ?? null,
        type: dto.type,
        operators: dto.operators,
        entryDate: new Date(dto.entryDate),
        departureDate: new Date(dto.departureDate),
        status: dto.status,
        checkStatus: dto.checkStatus,
        imageUrl: dto.imageUrl,
        model: dto.model,
        safeLoad: dto.safeLoad,
        brand: dto.brand,
        voltage: dto.voltage,
        manufacturer: dto.manufacturer,
        manufactureDate: new Date(dto.manufactureDate),
        certificateNumber: dto.certificateNumber,
        certificateStartDate: new Date(dto.certificateStartDate),
        certificateEndDate: new Date(dto.certificateEndDate),
        certificateStatus: dto.certificateStatus,
        inspectorId: dto.inspectorId,
        inspectorName: dto.inspectorName,
        creator: dto.creator,
        createTime: new Date(dto.createTime),
        metadata: dto.metadata,
      };
    });

    await this.deviceModel.bulkCreate(resolvedDtos, {
      updateOnDuplicate: [
        'siteId',
        'cicSiteId',
        'machineId',
        'machineType',
        'type',
        'operators',
        'entryDate',
        'departureDate',
        'status',
        'checkStatus',
        'imageUrl',
        'model',
        'safeLoad',
        'brand',
        'voltage',
        'manufacturer',
        'manufactureDate',
        'certificateNumber',
        'certificateStartDate',
        'certificateEndDate',
        'certificateStatus',
        'inspectorId',
        'inspectorName',
        'creator',
        'createTime',
        'metadata',
      ],
    });
  }

  /**
   * Find a single Digital Tracking System device by its deviceSn
   */
  async findByDeviceSn(deviceSn: string): Promise<DigitalTrackingDevice | null> {
    return this.deviceModel.findOne({ where: { deviceSn } });
  }

  /**
   * Find multiple Digital Tracking System devices by their deviceSn.
   * @param options.fields - When provided, only these attributes are selected (e.g. ['deviceSn'] for duplicate checks).
   */
  async findManyByDeviceSn(
    deviceSn: string[],
    options?: { fields?: string[] },
  ): Promise<DigitalTrackingDevice[]> {
    const attributes = options?.fields?.length ? options.fields : undefined;
    return this.deviceModel.findAll({
      where: { deviceSn: deviceSn },
      ...(attributes && { attributes }),
    });
  }

  /**
   * Validate that all deviceSns exist in the digital_tracking_devices table
   */
  async validateDeviceSns(deviceSns: string[]): Promise<void> {
    const existingDevices = await this.findManyByDeviceSn(deviceSns);
    const existingDeviceSnSet = new Set(existingDevices.map((d) => d.deviceSn));
    const missingDeviceSns = deviceSns.filter((sn) => !existingDeviceSnSet.has(sn));

    if (missingDeviceSns.length > 0) {
      throw new BadRequestException(
        `Digital Tracking device(s) with deviceSn(s) ${missingDeviceSns.join(', ')} do not exist`,
      );
    }
  }

  /**
   * Delete a Digital Tracking System device by its deviceSn.
   * 21.2SW-DTS-002 Delete device data
   */
  async deleteDeviceBySn(deviceSn: string, siteId: string): Promise<void> {
    if (!deviceSn) {
      throw new BadRequestException('deviceSn is required');
    }
    const result = await this.deviceModel.destroy({
      where: { deviceSn, siteId },
    });
    if (result === 0) {
      throw new NotFoundException('Device not found');
    }
  }

  /**
   * Query Digital Tracking devices with site-based filtering, pagination, search and status filters
   * Filters by user's siteId or cicSiteId
   */
  async findAllCmp(
    query: QueryDigitalTrackingDeviceDto,
    userSiteId?: string,
    userCicSiteId?: number,
  ): Promise<{
    data: DigitalTrackingDevice[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  }> {
    const { page = 1, pageSize = 20, ...filters } = query;
    const offset = (page - 1) * pageSize;

    const where: any = {};

    if (userSiteId) {
      where.siteId = userSiteId;
    } else if (userCicSiteId) {
      where.cicSiteId = userCicSiteId;
    } else {
      throw new BadRequestException('User must have siteId or cicSiteId');
    }

    if (filters.keyword) {
      const keyword = filters.keyword.trim();
      if (keyword) {
        where[Op.or] = [
          { deviceSn: { [Op.like]: `%${keyword}%` } },
          { machineId: { [Op.like]: `%${keyword}%` } },
          { model: { [Op.like]: `%${keyword}%` } },
          { brand: { [Op.like]: `%${keyword}%` } },
        ];
      }
    }

    if (filters.status !== undefined) {
      where.status = filters.status;
    }

    if (filters.certificateStatus !== undefined) {
      where.certificateStatus = filters.certificateStatus;
    }

    const order: any[] = [];
    if (filters.sortBy) {
      const validSortFields = [
        'createdAt',
        'entryDate',
        'departureDate',
        'manufactureDate',
        'createTime',
        'deviceSn',
        'machineId',
        'model',
        'brand',
        'voltage',
        'manufacturer',
        'certificateNumber',
        'certificateStartDate',
        'certificateEndDate',
        'certificateStatus',
        'inspectorId',
        'inspectorName',
        'creator',
      ];
      if (validSortFields.includes(filters.sortBy)) {
        const sortOrder = filters.sortOrder || 'DESC';
        order.push([filters.sortBy, sortOrder]);
      }
    }
    if (order.length === 0) {
      order.push(['createdAt', 'DESC']);
    }

    const { rows: data, count: total } = await this.deviceModel.findAndCountAll({
      where,
      limit: pageSize,
      offset,
      order,
    });

    const totalPages = Math.ceil(total / pageSize);

    return {
      data,
      total,
      page,
      pageSize,
      totalPages,
    };
  }

  /**
   * Find a single Digital Tracking device by deviceSn with site-based filtering
   */
  async findByDeviceSnCmp(
    deviceSn: string,
    userSiteId?: string,
    userCicSiteId?: number,
  ): Promise<DigitalTrackingDevice> {
    const where: any = { deviceSn };

    if (userSiteId) {
      where.siteId = userSiteId;
    } else if (userCicSiteId) {
      where.cicSiteId = userCicSiteId;
    } else {
      throw new BadRequestException('User must have siteId or cicSiteId');
    }

    const device = await this.deviceModel.findOne({ where });

    if (!device) {
      throw new NotFoundException(`Digital Tracking device with deviceSn '${deviceSn}' not found`);
    }

    return device;
  }
}
