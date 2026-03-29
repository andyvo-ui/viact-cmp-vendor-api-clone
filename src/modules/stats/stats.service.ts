import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op, fn, col } from 'sequelize';
import { Monitor } from 'src/database/models/monitor.model';
import { Detection } from 'src/database/models/detection.model';
import { Engine } from 'src/database/models/engine.model';
import { AiMonitoringDeviceAlert } from 'src/database/models/ai-monitoring-alert.model';

@Injectable()
export class StatsService {
  constructor(
    @InjectModel(Monitor) private monitorModel: typeof Monitor,
    @InjectModel(Detection) private detectionModel: typeof Detection,
    @InjectModel(Engine) private engineModel: typeof Engine,
    @InjectModel(AiMonitoringDeviceAlert) private alertModel: typeof AiMonitoringDeviceAlert,
  ) {}

  private async getMonitorIds(siteId: string): Promise<string[]> {
    const monitors = await this.monitorModel.findAll({ where: { company_code: siteId }, attributes: ['id'] });
    return monitors.map((m) => m.id);
  }

  private buildDateWhere(monitorIds: string[], from?: string, to?: string) {
    const where: any = { monitor_id: { [Op.in]: monitorIds } };
    if (from || to) {
      where.timestamp = {};
      if (from) where.timestamp[Op.gte] = new Date(from);
      if (to) where.timestamp[Op.lte] = new Date(to);
    }
    return where;
  }

  async getMonitorStatusCount(siteId: string) {
    const monitors = await this.monitorModel.findAll({ where: { company_code: siteId } });
    const result: Record<string, number> = {};
    for (const m of monitors) {
      const status = (m as any).status || 'unknown';
      result[status] = (result[status] || 0) + 1;
    }
    return { total: monitors.length, by_status: result };
  }

  async getIotConnectionStatusCount(siteId: string) {
    return this.getMonitorStatusCount(siteId);
  }

  async getAlertsTrendSummaryAll(siteId: string, from?: string, to?: string) {
    const monitorIds = await this.getMonitorIds(siteId);
    if (!monitorIds.length) return { total: 0, approved: 0, pending: 0, rejected: 0 };
    const where = this.buildDateWhere(monitorIds, from, to);
    const [total, approved, rejected] = await Promise.all([
      this.detectionModel.count({ where }),
      this.detectionModel.count({ where: { ...where, approved: 'yes' } }),
      this.detectionModel.count({ where: { ...where, approved: 'rejected' } }),
    ]);
    return { total, approved, pending: total - approved - rejected, rejected };
  }

  async getAlertsTrendSummary(siteId: string, dataSource?: string, duration?: string, alertType?: string, to?: string) {
    if (!dataSource || dataSource !== 'camera') {
      return { total: 0, previous_total: 0, change_percent: 0, alerts: [] };
    }
    const monitorIds = await this.getMonitorIds(siteId);
    if (!monitorIds.length) return { total: 0, previous_total: 0, change_percent: 0, alerts: [] };
    const durationMs = duration === '7d' ? 7 * 86400000 : duration === '30d' ? 30 * 86400000 : 86400000;
    const toDate = to ? new Date(to) : new Date();
    const fromDate = new Date(toDate.getTime() - durationMs);
    const where = this.buildDateWhere(monitorIds, fromDate.toISOString(), toDate.toISOString());
    if (alertType) where.engine = alertType;
    const total = await this.detectionModel.count({ where });
    return { total, previous_total: 0, change_percent: 0, alerts: [] };
  }

  async getAlertTrendsByRange(siteId: string, from?: string, to?: string) {
    const monitorIds = await this.getMonitorIds(siteId);
    if (!monitorIds.length) return [];
    const where = this.buildDateWhere(monitorIds, from, to);
    const detections = await this.detectionModel.findAll({
      where,
      attributes: [
        [fn('DATE', col('timestamp')), 'date'],
        [fn('COUNT', col('id')), 'count'],
      ],
      group: [fn('DATE', col('timestamp'))],
      order: [[fn('DATE', col('timestamp')), 'ASC']],
      raw: true,
    });
    return detections;
  }

  async getOverview(siteId: string, from?: string, to?: string) {
    const monitors = await this.monitorModel.findAll({ where: { company_code: siteId }, attributes: ['id'] });
    const monitorIds = monitors.map((m) => m.id);
    const where = this.buildDateWhere(monitorIds, from, to);
    const [totalDetections, pendingDetections, approvedDetections] = await Promise.all([
      this.detectionModel.count({ where }),
      this.detectionModel.count({ where: { ...where, approved: 'no' } }),
      this.detectionModel.count({ where: { ...where, approved: 'yes' } }),
    ]);
    return {
      total_monitors: monitors.length,
      total_detections: totalDetections,
      pending_detections: pendingDetections,
      approved_detections: approvedDetections,
    };
  }

  async getAlertSummary(siteId: string, from?: string, to?: string, engines?: string[]) {
    const where: any = {
      siteId,
      alertStatus: { [Op.ne]: 0 },  // approved only (1=Processing, 2=Processed)
    };
    if (from || to) {
      where.alertTime = {};
      if (from) where.alertTime[Op.gte] = new Date(from);
      if (to) where.alertTime[Op.lte] = new Date(to);
    }
    if (engines?.length) where.alertType = { [Op.in]: engines };

    // Get grouped counts by alertType
    const rows = await this.alertModel.findAll({
      where,
      attributes: [['alertType', 'engine'], [fn('COUNT', col('alertId')), 'count']],
      group: ['alertType'],
      raw: true,
    }) as any[];

    if (!rows.length) return [];

    // Fetch engine details for matched alert types
    const engineIds = rows.map((r) => r.engine).filter(Boolean);
    const engineDetails = await this.engineModel.findAll({
      where: { id: { [Op.in]: engineIds }, show_on_home: true },
      attributes: ['id', 'name', 'color', 'title', 'show_on_home'],
      raw: true,
    });
    const engineMap = Object.fromEntries(engineDetails.map((e) => [e.id, e]));

    // Return only engines that have engineDetail (show_on_home=true), matching ECMP behavior
    return rows
      .filter((r) => engineMap[r.engine])
      .map((r) => ({
        engine: r.engine,
        count: parseInt(r.count, 10),
        engineDetail: engineMap[r.engine],
      }));
  }

  async getCameraAlertDistribution(siteId: string, from?: string, to?: string, engines?: string[]) {
    const monitors = await this.monitorModel.findAll({ where: { company_code: siteId } });
    const monitorIds = monitors.map((m) => m.id);
    if (!monitorIds.length) return [];
    const where = this.buildDateWhere(monitorIds, from, to);
    if (engines?.length) where.engine = { [Op.in]: engines };
    const byCamera = await this.detectionModel.findAll({
      where,
      attributes: ['monitor_id', [fn('COUNT', col('id')), 'count']],
      group: ['monitor_id'],
      raw: true,
    }) as any[];
    return byCamera.map((row: any) => {
      const monitor = monitors.find((m) => m.id === row.monitor_id);
      return { monitor_id: row.monitor_id, name: monitor?.name || '', count: row.count };
    });
  }

  async getTrends(siteId: string, _group?: string) {
    const monitorIds = await this.getMonitorIds(siteId);
    if (!monitorIds.length) return { sum: [], average: 0 };
    const where: any = { monitor_id: { [Op.in]: monitorIds } };
    const sum = await this.detectionModel.findAll({
      where,
      attributes: [
        [fn('DATE', col('timestamp')), 'date'],
        [fn('COUNT', col('id')), 'count'],
      ],
      group: [fn('DATE', col('timestamp'))],
      order: [[fn('DATE', col('timestamp')), 'ASC']],
      limit: 30,
      raw: true,
    });
    const total = await this.detectionModel.count({ where });
    return { sum, average: sum.length ? Math.round(total / sum.length) : 0 };
  }

  async getEngineAlerts(siteId: string, from?: string, to?: string) {
    const monitorIds = await this.getMonitorIds(siteId);
    if (!monitorIds.length) return [];
    const where = this.buildDateWhere(monitorIds, from, to);
    return this.detectionModel.findAll({
      where,
      attributes: ['engine', [fn('COUNT', col('id')), 'count']],
      group: ['engine'],
      raw: true,
    }) as any;
  }

  async getObjectsCount(siteId: string, from?: string, to?: string, object?: string) {
    const monitorIds = await this.getMonitorIds(siteId);
    if (!monitorIds.length) return { total: 0, data: [] };
    const where = this.buildDateWhere(monitorIds, from, to);
    if (object) where.engine = object;
    const total = await this.detectionModel.count({ where });
    return { total, data: [] };
  }

  async getEventsTelegram(siteId: string, from?: string, to?: string, page = 1, limit = 20) {
    const monitorIds = await this.getMonitorIds(siteId);
    if (!monitorIds.length) return { total: 0, data: [], page };
    const where = this.buildDateWhere(monitorIds, from, to);
    const { rows, count } = await this.detectionModel.findAndCountAll({
      where,
      order: [['timestamp', 'DESC']],
      limit,
      offset: (page - 1) * limit,
    });
    return { total: count, data: rows, page };
  }

  async getPermitTelegramEvents(_siteId: string) {
    return { total: 0, data: [] };
  }

  async getSmartLockTelegramEvents(_siteId: string) {
    return { total: 0, data: [] };
  }
}
