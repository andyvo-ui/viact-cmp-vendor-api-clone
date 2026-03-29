import { Injectable, BadRequestException, Logger, NotFoundException } from '@nestjs/common';
import { Op } from 'sequelize';
import { InjectModel } from '@nestjs/sequelize';
import { AiMonitoringDevice } from 'src/database/models/ai-monitoring-device.model';
import { AiMonitoringMeasurement } from 'src/database/models/ai-monitoring-measurement.model';
import { DeviceLatestMeasurement } from 'src/database/models/device-latest-measurement.model';
import { Company } from 'src/database/models/company.model';
import { SitesService } from 'src/modules/sites/sites.service';
import { PushAiMonitoringDeviceDto } from '../dto/push.ai-monitoring-device.param.dto';
import { QueryAiDeviceDto } from '../dto/query.ai-device.param.dto';
import { CATEGORY_4S_IOT_DEVICE } from 'src/common/constants/category4s.constant';

const JSON_FIELDS_UPDATE = [
  'deviceSn',
  'siteId',
  'cicSiteId',
  'deviceName',
  'machineId',
  'machineType',
  'pushTime',
  'metadata',
  'snapshot',
  'snapshotCreatedAt',
  'type',
  'color',
  'status',
  'engines',
  'enginesRequireApproval',
  'zone',
  'pendingEngines',
  'config',
  'graph',
  'rule',
  'seqNoFormat',
  'description',
  'isThermalCamera',
  'isVideo',
  'isDroneVideo',
  'cameraIdentification',
  'platformDeviceId',
  'batteryMonitoringDeviceSn',
  'batteryPercentage',
  'batteryThreshold',
];

@Injectable()
export class AiMonitoringDevicesService {
  private readonly logger = new Logger(AiMonitoringDevicesService.name);

  constructor(
    @InjectModel(AiMonitoringDevice)
    private readonly aiMonitoringDeviceModel: typeof AiMonitoringDevice,
    @InjectModel(AiMonitoringMeasurement)
    private readonly aiMonitoringMeasurementModel: typeof AiMonitoringMeasurement,
    @InjectModel(Company)
    private readonly companyModel: typeof Company,
    private readonly sitesService: SitesService,
  ) {}

  /**
   * Batch upsert AI Monitoring devices.
   */
  async upsertDevices(dtos: PushAiMonitoringDeviceDto[]): Promise<AiMonitoringDevice[]> {
    if (!Array.isArray(dtos) || dtos.length === 0) {
      throw new BadRequestException('Request body must be a non-empty array of devices');
    }

    const resolvedSites = await this.sitesService.batchResolveSiteIds(
      dtos.map((dto) => ({ siteId: dto.siteId, cicSiteId: dto.cicSiteId })),
    );

    const payloads: Partial<AiMonitoringDevice>[] = dtos.map((dto, index) => ({
      ...dto,
      siteId: resolvedSites[index].siteId,
      cicSiteId: resolvedSites[index].cicSiteId,
      pushTime: new Date(dto.pushTime),
      snapshotCreatedAt: dto.snapshotCreatedAt ? new Date(dto.snapshotCreatedAt) : undefined,
    }));

    return this.aiMonitoringDeviceModel.bulkCreate(payloads, {
      updateOnDuplicate: JSON_FIELDS_UPDATE,
    });
  }

  /**
   * Find a single AI Monitoring device by its deviceSn.
   */
  async findByDeviceSn(deviceSn: string): Promise<AiMonitoringDevice | null> {
    return this.aiMonitoringDeviceModel.findOne({ where: { deviceSn } });
  }

  /**
   * Find multiple AI Monitoring devices by their deviceSn.
   */
  async findManyByDeviceSn(
    deviceSn: string[],
    options?: { fields?: string[] },
  ): Promise<AiMonitoringDevice[]> {
    const attributes = options?.fields?.length ? options.fields : undefined;
    return this.aiMonitoringDeviceModel.findAll({
      where: { deviceSn: deviceSn },
      ...(attributes && { attributes }),
    });
  }

  /**
   * Validate that all deviceSns exist in the ai_monitoring_devices table.
   */
  async validateDeviceSns(deviceSns: string[]): Promise<void> {
    const existingDevices = await this.findManyByDeviceSn(deviceSns);
    const existingDeviceSnSet = new Set(existingDevices.map((d) => d.deviceSn));
    const missingDeviceSns = deviceSns.filter((sn) => !existingDeviceSnSet.has(sn));

    if (missingDeviceSns.length > 0) {
      throw new BadRequestException(
        `AI Monitoring device(s) with deviceSn(s) ${missingDeviceSns.join(', ')} do not exist`,
      );
    }
  }

  /**
   * Query devices with site-based filtering and pagination (original CMP format).
   */
  async findAll(
    query: QueryAiDeviceDto,
    userSiteId?: string,
    userCicSiteId?: number,
  ): Promise<{
    data: AiMonitoringDevice[];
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

    if (filters.deviceSn) where.deviceSn = filters.deviceSn;
    if (filters.machineId) where.machineId = filters.machineId;
    if (filters.machineType !== undefined) where.machineType = filters.machineType;
    if (filters.searchName) where.deviceName = { [Op.like]: `%${filters.searchName}%` };

    const measurementIncludeWhere: any = { category4S: CATEGORY_4S_IOT_DEVICE.AI_MONITORING };
    if (userSiteId) measurementIncludeWhere.siteId = userSiteId;
    else if (userCicSiteId) measurementIncludeWhere.cicSiteId = userCicSiteId;

    const { rows: data, count: total } = await this.aiMonitoringDeviceModel.findAndCountAll({
      where,
      limit: pageSize,
      offset,
      order: [['createdAt', 'DESC']],
      include: [
        {
          model: DeviceLatestMeasurement,
          as: 'latestMeasurements',
          where: measurementIncludeWhere,
          required: false,
          attributes: ['measurementType', 'dataType', 'value', 'unit', 'pushTime', 'observedAt', 'metadata'],
        },
      ],
    });

    return { data, total, page, pageSize, totalPages: Math.ceil(total / pageSize) };
  }

  /**
   * Find a single device by ID with site-based filtering (original CMP format).
   */
  async findOne(id: number, userSiteId?: string, userCicSiteId?: number): Promise<AiMonitoringDevice> {
    const where: any = { id };

    if (userSiteId) where.siteId = userSiteId;
    else if (userCicSiteId) where.cicSiteId = userCicSiteId;
    else throw new BadRequestException('User must have siteId or cicSiteId');

    const device = await this.aiMonitoringDeviceModel.findOne({ where });
    if (!device) throw new NotFoundException(`Device with id ${id} not found`);
    return device;
  }

  // ---------------------------------------------------------------------------
  // ECMP UI-compatible methods — return ICamera shape
  // ---------------------------------------------------------------------------

  /**
   * Return all devices for a company in ECMP monitors ICamera shape.
   * Used by GET /api/monitor so ECMP UI needs no changes.
   * company_code maps to ai_monitoring_devices.siteId — SP must push with matching siteId.
   */
  async findAllAsMonitors(company_code: string, query: { orderBy?: string; text_search?: string; engines?: string } = {}): Promise<object[]> {
    const where: any = { siteId: company_code };

    if (query.text_search) {
      where.deviceName = { [Op.like]: `%${query.text_search}%` };
    }

    const order: any[] = query.orderBy
      ? [[query.orderBy === 'name' ? 'deviceName' : query.orderBy, 'ASC']]
      : [['deviceName', 'ASC']];

    const devices = await this.aiMonitoringDeviceModel.findAll({ where, order });
    let result = devices.map((d) => this.toMonitorShape(d));

    // Client-side engines filter (same as ECMP behaviour)
    if (query.engines) {
      result = result.filter((m: any) => Array.isArray(m.engines) && m.engines.includes(query.engines));
    }

    return result;
  }

  /**
   * Return a single device in ECMP monitors ICamera shape.
   * Used by GET /api/monitor/:id — id = deviceSn.
   */
  async findOneAsMonitor(deviceSn: string, company_code: string): Promise<object> {
    const device = await this.aiMonitoringDeviceModel.findOne({
      where: { deviceSn, siteId: company_code },
    });
    if (!device) throw new NotFoundException(`Monitor ${deviceSn} not found`);
    return this.toMonitorShape(device);
  }

  /**
   * Return zone data for a device by deviceSn (public, no auth).
   * Used by GET /api/monitor/public/:id/zones.
   */
  async getPublicZones(deviceSn: string): Promise<{ id: string; zone: any; name: string }> {
    const device = await this.aiMonitoringDeviceModel.findOne({
      where: { deviceSn },
      attributes: ['deviceSn', 'deviceName', 'zone'],
    });
    if (!device) throw new NotFoundException(`Monitor ${deviceSn} not found`);
    return {
      id: device.deviceSn,
      zone: this.parseJson(device.zone, []),
      name: device.deviceName,
    };
  }

  /**
   * Update a device in ECMP ICamera format.
   * Body uses ICamera field names; maps back to AiMonitoringDevice columns.
   */
  async updateMonitor(deviceSn: string, company_code: string, body: any): Promise<object> {
    const device = await this.aiMonitoringDeviceModel.findOne({
      where: { deviceSn, siteId: company_code },
    });
    if (!device) throw new NotFoundException(`Monitor ${deviceSn} not found`);

    // Map ICamera fields → AiMonitoringDevice columns
    const updates: Partial<AiMonitoringDevice> = {};
    if (body.name !== undefined) updates.deviceName = body.name;
    if (body.type !== undefined) updates.type = body.type;
    if (body.color !== undefined) updates.color = body.color;
    if (body.status !== undefined) updates.status = body.status;
    if (body.snapshot !== undefined) updates.snapshot = body.snapshot;
    if (body.snapshot_created_at !== undefined)
      updates.snapshotCreatedAt = body.snapshot_created_at
        ? new Date(body.snapshot_created_at)
        : null;
    if (body.seq_no_format !== undefined) updates.seqNoFormat = body.seq_no_format;
    if (body.description !== undefined) updates.description = body.description;
    if (body.is_thermal_camera !== undefined) updates.isThermalCamera = body.is_thermal_camera;
    if (body.is_video !== undefined) updates.isVideo = body.is_video;
    if (body.is_drone_video !== undefined) updates.isDroneVideo = body.is_drone_video;
    if (body.camera_identification !== undefined)
      updates.cameraIdentification = body.camera_identification;
    if (body.platform_device_id !== undefined) updates.platformDeviceId = body.platform_device_id;
    if (body.battery_monitoring_device_sn !== undefined)
      updates.batteryMonitoringDeviceSn = body.battery_monitoring_device_sn;
    if (body.battery_percentage !== undefined) updates.batteryPercentage = body.battery_percentage;
    if (body.battery_threshold !== undefined) updates.batteryThreshold = body.battery_threshold;

    // JSON array/object fields — store as JSON string
    if (body.engines !== undefined) updates.engines = JSON.stringify(body.engines);
    if (body.engines_require_approval !== undefined)
      updates.enginesRequireApproval = JSON.stringify(body.engines_require_approval);
    if (body.pending_engines !== undefined) updates.pendingEngines = JSON.stringify(body.pending_engines);
    if (body.zone !== undefined) updates.zone = JSON.stringify(body.zone);
    if (body.graph !== undefined) updates.graph = JSON.stringify(body.graph);
    if (body.rule !== undefined) updates.rule = JSON.stringify(body.rule);
    if (body.config !== undefined) updates.config = JSON.stringify(body.config);

    // Metadata fields — merge with existing metadata
    const hasMetadataUpdate =
      body.connection_uri !== undefined ||
      body.sub_connection_uri !== undefined ||
      body.rtmp_uri !== undefined ||
      body.location !== undefined;
    if (hasMetadataUpdate) {
      const existingMeta = device.metadata ?? {};
      updates.metadata = {
        ...existingMeta,
        ...(body.connection_uri !== undefined && { streamUrl: body.connection_uri }),
        ...(body.sub_connection_uri !== undefined && { subStreamUrl: body.sub_connection_uri }),
        ...(body.rtmp_uri !== undefined && { rtmpUrl: body.rtmp_uri }),
        ...(body.location !== undefined && { locationDesc: body.location }),
      };
    }

    await device.update(updates);
    return this.toMonitorShape(device);
  }

  // ---------------------------------------------------------------------------

  private parseJson(value: string | undefined | null, fallback: any): any {
    if (!value) return fallback;
    try {
      return JSON.parse(value);
    } catch {
      return fallback;
    }
  }

  private toMonitorShape(device: AiMonitoringDevice): object {
    return {
      id: device.deviceSn,
      sn: device.deviceSn,
      company_code: device.siteId,
      name: device.deviceName,
      connection_uri: device.metadata?.streamUrl ?? '',
      sub_connection_uri: device.metadata?.subStreamUrl ?? '',
      rtmp_uri: device.metadata?.rtmpUrl ?? '',
      location: device.metadata?.locationDesc ?? '',
      snapshot: device.snapshot ?? '',
      snapshot_created_at: device.snapshotCreatedAt ?? null,
      type: device.type ?? 'camera',
      color: device.color ?? 'blue',
      status: device.status ?? 'online',
      engines: this.parseJson(device.engines, []),
      engines_require_approval: this.parseJson(device.enginesRequireApproval, []),
      pending_engines: this.parseJson(device.pendingEngines, []),
      zone: this.parseJson(device.zone, []),
      graph: this.parseJson(device.graph, {}),
      rule: this.parseJson(device.rule, []),
      config: this.parseJson(device.config, {}),
      seq_no_format: device.seqNoFormat ?? '',
      description: device.description ?? '',
      is_thermal_camera: device.isThermalCamera ?? false,
      is_video: device.isVideo ?? false,
      is_drone_video: device.isDroneVideo ?? false,
      camera_identification: device.cameraIdentification ?? '',
      platform_device_id: device.platformDeviceId ?? '',
      battery_monitoring_device_sn: device.batteryMonitoringDeviceSn ?? '',
      battery_percentage: device.batteryPercentage ?? null,
      battery_threshold: device.batteryThreshold ?? null,
      created_at: device.createdAt,
      updated_at: device.updatedAt,
    };
  }
}
