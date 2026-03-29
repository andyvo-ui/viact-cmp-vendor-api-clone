import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op, Sequelize } from 'sequelize';
import { Detection } from 'src/database/models/detection.model';
import { Monitor } from 'src/database/models/monitor.model';
import { UserNotification } from 'src/database/models/user-notification.model';
import { Company } from 'src/database/models/company.model';
import { Engine } from 'src/database/models/engine.model';
import { UserSetting } from 'src/database/models/user-setting.model';

/** Parse date string that may be ISO, space-separated datetime, or date-only. */
function parseDate(str: string, endOfDay = false): Date {
  if (!str) return null;
  const hasTime = str.includes('T') || str.includes(' ');
  if (hasTime) return new Date(str.replace(' ', 'T'));
  return new Date(str + (endOfDay ? 'T23:59:59' : 'T00:00:00'));
}

@Injectable()
export class DashboardService {
  constructor(
    @InjectModel(Detection) private readonly detectionModel: typeof Detection,
    @InjectModel(Monitor) private readonly monitorModel: typeof Monitor,
    @InjectModel(UserNotification) private readonly userNotificationModel: typeof UserNotification,
    @InjectModel(Company) private readonly companyModel: typeof Company,
    @InjectModel(Engine) private readonly engineModel: typeof Engine,
    @InjectModel(UserSetting) private readonly userSettingModel: typeof UserSetting,
  ) {}

  async getAlertsSummary(siteId: string, periodFrom?: string, periodTo?: string) {
    const monitors = await this.monitorModel.findAll({
      where: { company_code: siteId },
      attributes: ['id', 'engines'],
    });
    const monitorIds = monitors.map((m) => m.id);

    if (monitorIds.length === 0) {
      return { total: 0, byEngine: [] };
    }

    const where: any = {
      alert: true,
      monitor_id: { [Op.in]: monitorIds },
    };

    if (periodFrom && periodTo) {
      where.timestamp = {
        [Op.between]: [parseDate(periodFrom), parseDate(periodTo, true)],
      };
    } else if (periodFrom) {
      where.timestamp = { [Op.gte]: parseDate(periodFrom) };
    } else if (periodTo) {
      where.timestamp = { [Op.lte]: parseDate(periodTo, true) };
    }

    const rows = await this.detectionModel.findAll({
      where,
      attributes: ['engine', [Sequelize.fn('COUNT', Sequelize.col('id')), 'count']],
      group: ['engine'],
      raw: true,
    }) as any[];

    const engineIds = rows.map((r) => r.engine).filter(Boolean);
    const engines = engineIds.length
      ? await this.engineModel.findAll({
          where: { id: { [Op.in]: engineIds } },
          attributes: ['id', 'name', 'color'],
          raw: true,
        })
      : [];

    const engineMap = new Map(engines.map((e: any) => [e.id, e]));

    const byEngine = rows.map((r) => ({
      engine: r.engine,
      engineName: (engineMap.get(r.engine) as any)?.name || r.engine,
      color: (engineMap.get(r.engine) as any)?.color || null,
      count: Number(r.count),
    }));

    const total = byEngine.reduce((sum, e) => sum + e.count, 0);

    return { total, byEngine };
  }

  async getBatterySummary(siteId: string) {
    const monitors = await this.monitorModel.findAll({
      where: {
        company_code: siteId,
        battery_monitoring_device_sn: { [Op.ne]: null },
      },
      attributes: ['id', 'name', 'battery_percentage', 'battery_threshold', 'battery_monitoring_device_sn', 'status'],
      raw: true,
    }) as any[];

    const total = monitors.length;
    const low = monitors.filter(
      (m) => m.battery_percentage != null && m.battery_threshold != null && m.battery_percentage <= m.battery_threshold,
    );
    const normal = monitors.filter(
      (m) => m.battery_percentage != null && m.battery_threshold != null && m.battery_percentage > m.battery_threshold,
    );
    const unknown = monitors.filter((m) => m.battery_percentage == null);

    return {
      total,
      low: low.length,
      normal: normal.length,
      unknown: unknown.length,
      monitors: monitors.map((m) => ({
        id: m.id,
        name: m.name,
        battery_percentage: m.battery_percentage,
        battery_threshold: m.battery_threshold,
        battery_monitoring_device_sn: m.battery_monitoring_device_sn,
        status: m.status,
        batteryStatus:
          m.battery_percentage == null
            ? 'unknown'
            : m.battery_percentage <= (m.battery_threshold ?? 20)
            ? 'low'
            : 'normal',
      })),
    };
  }

  async getApprovalCount(siteId: string, periodFrom?: string, periodTo?: string) {
    const monitors = await this.monitorModel.findAll({
      where: { company_code: siteId },
      attributes: ['id'],
    });
    const monitorIds = monitors.map((m) => m.id);

    if (monitorIds.length === 0) {
      return { no: 0, yes: 0, rejected: 0, expired: 0, total: 0 };
    }

    const where: any = {
      alert: true,
      monitor_id: { [Op.in]: monitorIds },
    };

    if (periodFrom && periodTo) {
      where.timestamp = {
        [Op.between]: [parseDate(periodFrom), parseDate(periodTo, true)],
      };
    } else if (periodFrom) {
      where.timestamp = { [Op.gte]: parseDate(periodFrom) };
    } else if (periodTo) {
      where.timestamp = { [Op.lte]: parseDate(periodTo, true) };
    }

    const rows = await this.detectionModel.findAll({
      where,
      attributes: ['approved', [Sequelize.fn('COUNT', Sequelize.col('id')), 'count']],
      group: ['approved'],
      raw: true,
    }) as any[];

    const counts: Record<string, number> = { no: 0, yes: 0, rejected: 0, expired: 0 };
    rows.forEach((r) => {
      if (r.approved in counts) {
        counts[r.approved] = Number(r.count);
      }
    });

    return {
      ...counts,
      total: Object.values(counts).reduce((sum, c) => sum + c, 0),
    };
  }

  async getZoomConfig(userId: string, siteId: string) {
    const setting = await this.userSettingModel.findOne({
      where: { user_id: userId, scope: 'map', type: 'zoom_config' },
    });

    if (setting?.data) {
      try {
        return JSON.parse(setting.data);
      } catch {
        return null;
      }
    }

    const company = await this.companyModel.findOne({
      where: { company_code: siteId },
      attributes: ['location', 'locale'],
    });

    if (!company) {
      return { zoom: 12, lat: 0, lng: 0 };
    }

    const location = company.location as any;
    const locale = company.locale as any;

    return {
      zoom: locale?.zoom ?? 12,
      lat: location?.lat ?? 0,
      lng: location?.lng ?? 0,
    };
  }

  async getNotifications(userId: string, siteId: string, limit?: number) {
    const where: any = { company_code: siteId };

    if (userId) {
      where[Op.or as any] = [{ user_id: userId }, { user_id: null }];
    }

    const query: any = {
      where,
      order: [['created_at', 'DESC']],
    };

    if (limit) {
      query.limit = Number(limit);
    }

    const total = await this.userNotificationModel.count({ where });
    const unread = await this.userNotificationModel.count({ where: { ...where, unread: true } });
    const data = await this.userNotificationModel.findAll(query);

    return { total, unread, data };
  }

  async markNotificationsRead(userId: string, siteId: string) {
    const where: any = {
      company_code: siteId,
      unread: true,
    };

    if (userId) {
      where[Op.or as any] = [{ user_id: userId }, { user_id: null }];
    }

    const [count] = await this.userNotificationModel.update(
      { unread: false, readed_at: new Date() },
      { where },
    );

    return { updated: count };
  }

  async getMonitorSnapshot(id: string, siteId: string) {
    const monitor = await this.monitorModel.findOne({
      where: { id, company_code: siteId },
      attributes: ['id', 'name', 'snapshot', 'snapshot_created_at', 'status'],
    });

    if (!monitor) {
      return null;
    }

    return {
      id: monitor.id,
      name: monitor.name,
      snapshot: monitor.snapshot,
      snapshot_created_at: monitor.snapshot_created_at,
      status: monitor.status,
    };
  }

  async getApprovalDetections(params: {
    siteId: string;
    period_from?: string;
    period_to?: string;
    timezone?: string;
    approved?: string;
    page?: number;
    limit?: number;
    monitorName?: string;
    engineName?: string;
    approvedBy?: string;
    orderBy?: string;
    order?: string;
  }) {
    const {
      siteId,
      period_from,
      period_to,
      approved,
      page = 1,
      limit = 20,
      monitorName,
      approvedBy,
      orderBy = 'timestamp',
      order = 'desc',
    } = params;

    const monitorWhere: any = { company_code: siteId };
    if (monitorName) {
      monitorWhere.name = { [Op.like]: `%${monitorName}%` };
    }

    const monitors = await this.monitorModel.findAll({
      where: monitorWhere,
      attributes: ['id'],
    });
    const monitorIds = monitors.map((m) => m.id);

    const where: any = {
      alert: true,
      monitor_id: { [Op.in]: monitorIds },
    };

    if (approved) {
      where.approved = { [Op.in]: approved.split(',').map((v) => v.trim()) };
    }

    if (period_from) {
      const toDate = period_to ? parseDate(period_to, true) : new Date();
      where.timestamp = { [Op.between]: [parseDate(period_from), toDate] };
    }

    if (approvedBy) {
      where.approved_by = { [Op.like]: `%${approvedBy}%` };
    }

    const offset = (page - 1) * limit;
    const validOrderBy = ['timestamp', 'approved', 'approved_by'].includes(orderBy) ? orderBy : 'timestamp';
    const validOrder = order.toLowerCase() === 'asc' ? 'ASC' : 'DESC';

    const { rows, count } = await this.detectionModel.findAndCountAll({
      where,
      order: [[validOrderBy, validOrder]],
      limit,
      offset,
    });

    const statusMap: Record<string, string> = {
      no: 'Pending',
      yes: 'Approved',
      rejected: 'Rejected',
      expired: 'Expired',
    };

    const data = rows.map((d) => {
      const raw = d.get({ plain: true }) as any;
      return {
        id: raw.id,
        imageUrl: raw.image_url,
        videoUrl: raw.video_url,
        isZone: Array.isArray(raw.zone) && raw.zone.length > 0 && typeof raw.image_url === 'string' && raw.image_url.includes('.jpg'),
        isVideo: typeof raw.video_url === 'string' && raw.video_url.includes('.mp4'),
        isImage: typeof raw.image_url === 'string' && raw.image_url.includes('.jpg'),
        zone: raw.zone,
        time: new Date(raw.timestamp).toTimeString().slice(0, 8),
        date: new Date(raw.timestamp).toLocaleDateString('en-GB'),
        engineName: raw.engine,
        monitorName: raw.monitor_id,
        companyCode: siteId,
        reason: raw.reason || '-',
        status: statusMap[raw.approved] || '-',
        approvedBy: raw.approved_by || '-',
      };
    });

    return { totalCount: count, data, page };
  }

  async updateDetectionStatus(
    siteId: string,
    approved: string,
    body: { ids?: string[]; approved_by?: string; reason?: string },
  ): Promise<{ updated: number }> {
    const monitors = await this.monitorModel.findAll({
      where: { company_code: siteId },
      attributes: ['id'],
    });
    const monitorIds = monitors.map((m) => m.id);

    const where: any = { monitor_id: { [Op.in]: monitorIds } };
    if (body.ids?.length) where.id = { [Op.in]: body.ids };

    const [count] = await this.detectionModel.update(
      {
        approved,
        ...(body.approved_by ? { approved_by: body.approved_by } : {}),
        ...(body.reason ? { reason: body.reason } : {}),
      },
      { where },
    );
    return { updated: count };
  }

  async getEnabledEngines(siteId: string) {
    const monitors = await this.monitorModel.findAll({
      where: { company_code: siteId },
      attributes: ['engines'],
    });
    const engineIds: string[] = monitors
      .map((m: any) => m.engines || [])
      .flat()
      .filter(Boolean);

    if (!engineIds.length) return [];

    return this.engineModel.findAll({
      where: { id: { [Op.in]: engineIds }, show_on_home: true },
      attributes: ['id', 'name', 'color'],
    });
  }

  async getHeatMapImages(siteId: string) {
    return this.monitorModel.findAll({
      attributes: ['id', 'name', 'snapshot'],
      where: { company_code: siteId, snapshot: { [Op.ne]: '' } },
      include: [
        {
          model: Detection,
          attributes: ['attributes'],
          required: true,
          where: { attributes: { [Op.ne]: null } },
        },
      ],
    } as any);
  }

  async getDetections(params: {
    siteId: string;
    period_from?: string;
    period_to?: string;
    monitor_id?: string;
    approved?: string;
    status?: string;
    engine?: string;
    page?: number;
    limit?: number;
    order?: string;
    order_by?: string;
  }) {
    const {
      siteId,
      period_from,
      period_to,
      monitor_id,
      approved,
      status,
      engine,
      page = 1,
      limit = 20,
      order = 'DESC',
      order_by = 'timestamp',
    } = params;

    const monitorWhere: any = { company_code: siteId };
    if (monitor_id) monitorWhere.id = monitor_id;

    const monitors = await this.monitorModel.findAll({ where: monitorWhere, attributes: ['id'] });
    const monitorIds = monitors.map((m) => m.id);

    const where: any = { alert: true, monitor_id: { [Op.in]: monitorIds } };
    if (approved) where.approved = { [Op.in]: approved.split(',').map((v) => v.trim()) };
    if (status) where.status = status;
    if (engine) where.engine = engine;
    if (period_from && period_to) {
      where.timestamp = { [Op.between]: [parseDate(period_from), parseDate(period_to, true)] };
    } else if (period_from) {
      where.timestamp = { [Op.gte]: parseDate(period_from) };
    } else if (period_to) {
      where.timestamp = { [Op.lte]: parseDate(period_to, true) };
    }

    const validOrderBy = ['timestamp', 'approved', 'approved_by', 'engine'].includes(order_by) ? order_by : 'timestamp';
    const validOrder = order.toLowerCase() === 'asc' ? 'ASC' : 'DESC';
    const offset = (page - 1) * limit;

    const { rows, count } = await this.detectionModel.findAndCountAll({
      where,
      order: [[validOrderBy, validOrder]],
      limit,
      offset,
    });

    return { rows, count, page, limit };
  }

  async getApprovalRejectionSummary(siteId: string, periodFrom?: string, periodTo?: string, engine?: string) {
    const monitors = await this.monitorModel.findAll({ where: { company_code: siteId }, attributes: ['id'] });
    const monitorIds = monitors.map((m) => m.id);

    if (!monitorIds.length) return { yes: 0, no: 0, rejected: 0, expired: 0, total: 0 };

    const where: any = { alert: true, monitor_id: { [Op.in]: monitorIds } };
    if (engine) where.engine = engine;
    if (periodFrom && periodTo) {
      where.timestamp = { [Op.between]: [parseDate(periodFrom), parseDate(periodTo, true)] };
    }

    const rows = await this.detectionModel.findAll({
      where,
      attributes: ['approved', [Sequelize.fn('COUNT', Sequelize.col('id')), 'count']],
      group: ['approved'],
      raw: true,
    }) as any[];

    const counts: Record<string, number> = { yes: 0, no: 0, rejected: 0, expired: 0 };
    rows.forEach((r) => {
      if (r.approved in counts) counts[r.approved] = Number(r.count);
    });

    return { ...counts, total: Object.values(counts).reduce((s, c) => s + c, 0) };
  }
}
