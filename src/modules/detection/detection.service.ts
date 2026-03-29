import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { Detection } from 'src/database/models/detection.model';
import { Monitor } from 'src/database/models/monitor.model';

/** Safely parse a date string that may be ISO ('2026-03-20T11:52:21.000Z'),
 *  space-separated ('2026-03-20 11:52:21'), or date-only ('2026-03-20').
 *  Appends a time suffix only when no time component is present. */
function parseDate(str: string, endOfDay = false): Date {
  if (!str) return null;
  const hasTime = str.includes('T') || str.includes(' ');
  if (hasTime) {
    // normalize space separator → T so Date constructor handles it uniformly
    return new Date(str.replace(' ', 'T'));
  }
  return new Date(str + (endOfDay ? 'T23:59:59' : 'T00:00:00'));
}

@Injectable()
export class DetectionService {
  constructor(
    @InjectModel(Detection) private detectionModel: typeof Detection,
    @InjectModel(Monitor) private monitorModel: typeof Monitor,
  ) {}

  async findAll(params: {
    siteId: string;
    engine?: string;
    monitorId?: string;
    periodFrom?: string;
    periodTo?: string;
    approved?: string;
    status?: string;
    limit?: number;
    page?: number;
    order?: string;
    orderBy?: string;
    q?: string;
  }) {
    const {
      siteId,
      engine,
      monitorId,
      periodFrom,
      periodTo,
      approved,
      status,
      limit = 10,
      page = 1,
      order = 'DESC',
      orderBy,
      q,
    } = params;

    const where: any = {};

    if (monitorId) {
      where.monitor_id = { [Op.in]: monitorId.split(',') };
    } else {
      const monitors = await this.monitorModel.findAll({
        where: { company_code: siteId },
        attributes: ['id'],
      });
      where.monitor_id = { [Op.in]: monitors.map((m) => m.id) };
    }

    if (engine) where.engine = engine;
    if (approved) where.approved = { [Op.in]: approved.split(',') };
    if (status) where.status = status;

    if (periodFrom && periodTo) {
      where.timestamp = {
        [Op.between]: [parseDate(periodFrom), parseDate(periodTo, true)],
      };
    } else if (periodFrom) {
      where.timestamp = { [Op.gte]: parseDate(periodFrom) };
    } else if (periodTo) {
      where.timestamp = { [Op.lte]: parseDate(periodTo, true) };
    }

    if (q) {
      where[Op.or] = [
        { id: { [Op.like]: `%${q}%` } },
      ];
    }

    const resolvedPage = Number(page);
    const resolvedLimit = Number(limit);
    const offset = (resolvedPage - 1) * resolvedLimit;
    const orderField = orderBy || 'timestamp';
    const orderDir = (order || 'DESC').toUpperCase();

    const { rows, count } = await this.detectionModel.findAndCountAll({
      where,
      limit: resolvedLimit,
      offset,
      order: [[orderField, orderDir]],
    });

    // Match ECMP response format: { totalCount, data, page }
    return {
      totalCount: count,
      data: rows,
      page: resolvedPage - 1, // ECMP uses 0-based page in response
    };
  }

  async getApprovalDetections(params: {
    siteId: string;
    approved?: string;
    engine?: string;
    monitorId?: string;
    periodFrom?: string;
    periodTo?: string;
    timezone?: string;
    searchBy?: string;
    searchValue?: string;
    limit?: number;
    page?: number;
    order?: string;
    orderBy?: string;
  }) {
    const {
      siteId,
      approved,
      engine,
      monitorId,
      periodFrom,
      periodTo,
      searchBy,
      searchValue,
      limit = 10,
      page = 1,
      order = 'DESC',
      orderBy = 'timestamp',
    } = params;
    const where: any = { alert: true };

    if (monitorId) {
      where.monitor_id = { [Op.in]: monitorId.split(',') };
    } else {
      const monitors = await this.monitorModel.findAll({ where: { company_code: siteId }, attributes: ['id'] });
      where.monitor_id = { [Op.in]: monitors.map((m) => m.id) };
    }

    if (engine) where.engine = { [Op.in]: engine.split(',') };
    if (approved) where.approved = { [Op.in]: approved.split(',') };

    if (periodFrom && periodTo) {
      where.timestamp = { [Op.between]: [parseDate(periodFrom), parseDate(periodTo, true)] };
    } else if (periodFrom) {
      where.timestamp = { [Op.gte]: parseDate(periodFrom) };
    } else if (periodTo) {
      where.timestamp = { [Op.lte]: parseDate(periodTo, true) };
    }

    if (searchBy && searchValue) {
      where[searchBy] = { [Op.like]: `%${searchValue}%` };
    }

    const offset = (Number(page) - 1) * Number(limit);
    const { rows, count } = await this.detectionModel.findAndCountAll({
      where,
      limit: Number(limit),
      offset,
      order: [[orderBy, order.toUpperCase()]],
    });

    // Fetch monitor details for response formatting
    const monitorIds = [...new Set(rows.map((r) => r.monitor_id))];
    const monitorsMap = new Map(
      (
        await this.monitorModel.findAll({
          where: { id: { [Op.in]: monitorIds } },
          attributes: ['id', 'name', 'company_code', 'zone'],
        })
      ).map((m) => [m.id, m]),
    );

    const statusMap: Record<string, string> = {
      no: 'Pending',
      yes: 'Approved',
      rejected: 'Rejected',
      expired: 'Expired',
    };

    const data = rows.map((d) => {
      const monitor = monitorsMap.get(d.monitor_id);
      return {
        ...d.get({ plain: true }),
        imageUrl: d.image_url,
        videoUrl: d.video_url,
        isZone: monitor?.zone?.length > 0 && d.image_url?.includes('.jpg'),
        isVideo: d.video_url?.includes('.mp4'),
        isImage: d.image_url?.includes('.jpg'),
        zone: d.zone?.length > 0 ? d.zone : monitor?.zone,
        engineName: d.engine,
        monitorName: monitor?.name,
        companyCode: monitor?.company_code,
        reason: d.reason || '-',
        status: statusMap[d.approved] || '-',
        approvedBy: d.approved_by || '-',
      };
    });

    return {
      data,
      page: Number(page),
      limit: Number(limit),
      total_pages: Math.ceil(count / Number(limit)),
      total: count,
    };
  }

  async findOne(id: string) {
    return this.detectionModel.findOne({ where: { id } });
  }

  async update(id: string, payload: any) {
    const clean = Object.fromEntries(Object.entries(payload).filter(([, v]) => v !== undefined));
    await this.detectionModel.update(clean, { where: { id } });
    return this.detectionModel.findOne({ where: { id } });
  }

  async updateMany(ids: string[], payload: any) {
    const clean = Object.fromEntries(Object.entries(payload).filter(([, v]) => v !== undefined));
    await this.detectionModel.update(clean, { where: { id: { [Op.in]: ids } } });
    return { updated: ids.length };
  }

  async remove(id: string) {
    return this.detectionModel.destroy({ where: { id } });
  }
}
