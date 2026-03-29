import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { ConfigService } from '@nestjs/config';
import { AiMonitoringDeviceAlert } from 'src/database/models/ai-monitoring-alert.model';
import { AiMonitoringDevice } from 'src/database/models/ai-monitoring-device.model';
import { Monitor } from 'src/database/models/monitor.model';
import { Engine } from 'src/database/models/engine.model';
import { PushAiAlertDto } from '../dto/push.ai-alert.param.dto';
import { PushAlertVideoDto } from '../dto/push.alert-video.param.dto';
import { UpdateAiAlertHandlingStatusDto } from '../dto/update.ai-alert-handling-status.param.dto';
import { QueryAiAlertDto } from '../dto/query.ai-alert.param.dto';
import { GetDetectionQueryDto } from '../dto/get-detection-query.dto';
import { AlertStatus } from 'src/common/enums/alert-status.enum';
import { SitesService } from 'src/modules/sites/sites.service';
import { Op, Sequelize } from 'sequelize';
import { QueryAiMonitoringOverviewChartDto } from '../dto/query.ai-monitoring-charts.param.dto';
import { getAppConfig } from 'src/config/app.config';

/**
 * Service for managing AI Monitoring Device Alert data
 * API 17.3HW-AC-003 Push alerts data
 */
@Injectable()
export class AiMonitoringAlertsService {
  private readonly logger = new Logger(AiMonitoringAlertsService.name);
  constructor(
    @InjectModel(AiMonitoringDeviceAlert)
    private alertModel: typeof AiMonitoringDeviceAlert,
    @InjectModel(AiMonitoringDevice)
    private deviceModel: typeof AiMonitoringDevice,
    @InjectModel(Monitor)
    private monitorModel: typeof Monitor,
    @InjectModel(Engine)
    private engineModel: typeof Engine,
    private readonly configService: ConfigService,
    private sitesService: SitesService,
  ) { }

  /**
   * Batch create alert records
   * Validates all siteIds and cicSiteIds exist before processing
   * Processes multiple alerts sequentially
   */
  async createBatch(
    alerts: PushAiAlertDto[],
    userSiteId: string,
  ): Promise<AiMonitoringDeviceAlert[]> {
    if (!Array.isArray(alerts) || alerts.length === 0) {
      throw new BadRequestException('Request body must be a non-empty array of alerts');
    }
    // Collect all unique alertIds from the batch
    const uniqueAlertIds = [...new Set(alerts.map((dto) => dto.alertId))];

    // Check for duplicate alertIds in the batch
    if (uniqueAlertIds.length !== alerts.length) {
      throw new BadRequestException('Duplicate alertIds found in the batch');
    }

    // Check if any alertIds already exist in the database
    await this.validateAlertIds(uniqueAlertIds, userSiteId);

    const resolvedSites = await this.sitesService.batchResolveSiteIds(
      alerts.map((dto) => ({ siteId: dto.siteId, cicSiteId: dto.cicSiteId })),
    );

    const resolvedAlerts = alerts.map((dto, index) => {
      return {
        ...dto,
        siteId: resolvedSites[index].siteId,
        cicSiteId: resolvedSites[index].cicSiteId,
        pushTime: new Date(dto.pushTime),
      };
    });
    return this.alertModel.bulkCreate(resolvedAlerts);
  }

  /**
   * Validate that all alertIds don't already exist in the database
   */
  private async validateAlertIds(alertIds: string[], siteId: string): Promise<void> {
    const existingAlerts = await this.alertModel.findAll({
      where: { alertId: { [Op.in]: alertIds }, siteId: siteId },
      attributes: ['alertId'],
    });

    if (existingAlerts.length > 0) {
      const existingAlertIds = existingAlerts.map((a) => a.alertId);
      throw new BadRequestException(
        `Alert(s) with alertId(s) ${existingAlertIds.join(', ')} already exist(s)`,
      );
    }
  }

  /**
   * Batch update alerts with video URLs
   * API 17.4HW-AC-004 Push alert video data
   */
  async updateAlertsVideo(videoDtos: PushAlertVideoDto[], userSiteId: string): Promise<void> {
    if (!Array.isArray(videoDtos) || videoDtos.length === 0) {
      throw new BadRequestException('Request body must be a non-empty array of video data');
    }

    // Collect all unique alertIds from the batch
    const alertIds = videoDtos.map((dto) => dto.alertId);

    // Check for duplicate alertIds in the batch
    const uniqueAlertIds = [...new Set(alertIds)];
    if (uniqueAlertIds.length !== alertIds.length) {
      throw new BadRequestException('Duplicate alertIds found in the batch');
    }

    // Validate all alerts exist in the database
    const existingAlerts = await this.alertModel.findAll({
      where: { alertId: alertIds, siteId: userSiteId },
    });

    // Process each video DTO in the batch
    for (const videoDto of videoDtos) {
      try {
        const alert = existingAlerts.find((a) => a.alertId === videoDto.alertId);
        if (!alert) {
          throw new NotFoundException(
            `Alert with alertId ${videoDto.alertId} not found in site id ${userSiteId}`,
          );
        }

        alert.videoUrl = videoDto.videoUrl;
        alert.videoUploadedAt = new Date(videoDto.pushTime);
        await alert.save();
      } catch (error) {
        this.logger.error(`Error updating alert video: ${error.message}`);
      }
    }
  }

  /**
   * Update handling status for multiple alerts in batch
   * API 17.6HW-AC-006 Push alert handling status
   */
  async updateHandlingStatus(
    alerts: UpdateAiAlertHandlingStatusDto[],
    userSiteId: string,
  ): Promise<void> {
    if (!Array.isArray(alerts) || alerts.length === 0) {
      throw new BadRequestException(
        'Request body must be a non-empty array of alert status updates',
      );
    }

    // Collect all unique alertIds from the batch
    const alertIds = alerts.map((a) => a.alertId);

    // check duplicatio alertId
    const uniqueAlertIds = [...new Set(alertIds)];
    if (uniqueAlertIds.length !== alertIds.length) {
      throw new BadRequestException('Duplicate alertIds found in the batch');
    }

    // Validate that all alertIds exist in the database
    const existingAlerts = await this.alertModel.findAll({
      where: { alertId: alertIds, siteId: userSiteId },
    });

    // Process each alert update
    for (const updateDto of alerts) {
      try {
        // Validate handleTime is provided when status is 2 (Processed)
        if (updateDto.alertStatus === AlertStatus.PROCESSED && !updateDto.handleTime) {
          throw new BadRequestException(
            `handleTime is required when alertStatus is 2 (Processed) for alertId: ${updateDto.alertId}`,
          );
        }

        // Find the alert
        const alert = existingAlerts.find((a) => a.alertId === updateDto.alertId);
        if (!alert) {
          throw new NotFoundException(`Alert with alertId ${updateDto.alertId} not found`);
        }

        // Update the alert
        alert.alertStatus = updateDto.alertStatus;
        alert.handleTime = new Date(updateDto.handleTime);
        await alert.save();
      } catch (error) {
        this.logger.error(error);
      }
    }
  }

  /**
   * Query alerts with site-based filtering and pagination
   * Filters by user's siteId or cicSiteId
   */
  async findAll(
    query: QueryAiAlertDto,
    userSiteId?: string,
    userCicSiteId?: number,
  ): Promise<{
    data: AiMonitoringDeviceAlert[];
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

    if (filters.deviceSn) {
      const deviceSnValues = filters.deviceSn.split(',').map((sn) => sn.trim()).filter((sn) => sn);
      if (deviceSnValues.length === 1) {
        where.deviceSn = deviceSnValues[0];
      } else if (deviceSnValues.length > 1) {
        where.deviceSn = { [Op.in]: deviceSnValues };
      }
    }

    if (filters.alertId) {
      where.alertId = filters.alertId;
    }

    if (filters.alertType !== undefined) {
      const alertTypeValues = filters.alertType.split(',').map((type) => type.trim()).filter((type) => type);
      if (alertTypeValues.length === 1) {
        where.alertType = alertTypeValues[0];
      } else if (alertTypeValues.length > 1) {
        where.alertType = { [Op.in]: alertTypeValues };
      }
    }

    if (filters.alertLevel !== undefined) {
      where.alertLevel = filters.alertLevel;
    }

    if (filters.alertStatus !== undefined) {
      const statusValues = filters.alertStatus
        .split(',')
        .map((status) => status.trim())
        .filter((status) => status)
        .map((status) => parseInt(status, 10))
        .filter((status) => !isNaN(status));
      if (statusValues.length === 1) {
        where.alertStatus = statusValues[0];
      } else if (statusValues.length > 1) {
        where.alertStatus = { [Op.in]: statusValues };
      }
    }

    if (filters.startDate || filters.endDate) {
      where.alertTime = {};
      if (filters.startDate) {
        where.alertTime[Op.gte] = new Date(filters.startDate);
      }
      if (filters.endDate) {
        where.alertTime[Op.lte] = new Date(filters.endDate);
      }
    }

    if (filters.keyword) {
      const keyword = filters.keyword.trim();
      if (keyword) {
        const escapedKeyword = keyword.replace(/%/g, '\\%').replace(/_/g, '\\_');
        const sequelize = this.alertModel.sequelize;
        const escapedJsonKeyword = sequelize?.escape(`%${escapedKeyword}%`) || `'%${escapedKeyword.replace(/'/g, "''")}%'`;
        where[Op.or] = [
          { alertId: { [Op.like]: `%${escapedKeyword}%` } },
          { deviceSn: { [Op.like]: `%${escapedKeyword}%` } },
          { alertType: { [Op.like]: `%${escapedKeyword}%` } },
          Sequelize.literal(
            `JSON_SEARCH(alertMessage, 'one', ${escapedJsonKeyword}, NULL, '$.*') IS NOT NULL`,
          ),
        ];
      }
    }

    const { rows: data, count: total } = await this.alertModel.findAndCountAll({
      where,
      include: [
        {
          model: AiMonitoringDevice,
          as: 'device',
          attributes: ['id', 'deviceName'],
          required: false,
        },
      ],
      limit: pageSize,
      offset,
      order: [['alertTime', 'DESC']],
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
   * Find a single alert by ID with site-based filtering
   */
  async findOne(
    id: number,
    userSiteId?: string,
    userCicSiteId?: number,
  ): Promise<AiMonitoringDeviceAlert> {
    const where: any = { id };

    if (userSiteId) {
      where.siteId = userSiteId;
    } else if (userCicSiteId) {
      where.cicSiteId = userCicSiteId;
    } else {
      throw new BadRequestException('User must have siteId or cicSiteId');
    }

    const alert = await this.alertModel.findOne({ where });

    if (!alert) {
      throw new NotFoundException(`Alert with id ${id} not found`);
    }

    return alert;
  }

  /**
   * Get alert counts grouped by alertType (MySQL GROUP BY). Filter by alertTime between from/to and user site.
   */
  async getAlertsCountByAlertTypes(
    from: string,
    to: string,
    userSiteId?: string,
    userCicSiteId?: number,
  ): Promise<Record<string, number>> {
    const where: any = {
      alertTime: { [Op.between]: [new Date(from), new Date(to)] },
    };
    if (userSiteId) {
      where.siteId = userSiteId;
    } else if (userCicSiteId !== undefined && userCicSiteId !== null) {
      where.cicSiteId = userCicSiteId;
    } else {
      throw new BadRequestException('User must have siteId or cicSiteId');
    }
    const rows = (await this.alertModel.findAll({
      where,
      attributes: [
        [Sequelize.fn('COUNT', Sequelize.col('id')), 'count'],
        'alertType',
      ],
      group: ['alertType'],
      raw: true,
    })) as unknown as { alertType: string; count: string }[];
    const result: Record<string, number> = {};
    for (const row of rows) {
      result[row.alertType] = parseInt(String(row.count), 10) || 0;
    }
    return result;
  }

  /**
   * Get overview chart: time-series buckets (date in user timezone) with counts per alert type.
   */
  async getAlertsOverviewChart(
    query: QueryAiMonitoringOverviewChartDto,
    userSiteId?: string,
    userCicSiteId?: number,
  ): Promise<Array<Record<string, string | number>>> {
    const { from, to, groupBy = 'day', timezone } = query;
    const where: any = {
      alertTime: { [Op.between]: [new Date(from), new Date(to)] },
    };
    if (userSiteId) {
      where.siteId = userSiteId;
    } else if (userCicSiteId !== undefined && userCicSiteId !== null) {
      where.cicSiteId = userCicSiteId;
    } else {
      throw new BadRequestException('User must have siteId or cicSiteId');
    }

    const { defaultTimezone } = getAppConfig(this.configService);
    const tz = timezone || defaultTimezone;
    const dateExpr =
      groupBy === 'day'
        ? `DATE(CONVERT_TZ(alertTime, 'UTC', '${tz}'))`
        : groupBy === 'week'
          ? `DATE_FORMAT(CONVERT_TZ(alertTime, 'UTC', '${tz}'), '%x-W%v')`
          : `DATE_FORMAT(CONVERT_TZ(alertTime, 'UTC', '${tz}'), '%Y-%m')`;
    const dateBucketLiteral = Sequelize.literal(dateExpr);

    const rows = (await this.alertModel.findAll({
      where,
      attributes: [
        [dateBucketLiteral, 'dateBucket'],
        'alertType',
        [Sequelize.fn('COUNT', Sequelize.col('id')), 'count'],
      ],
      group: ['dateBucket', 'alertType'],
      order: [[dateBucketLiteral, 'ASC']],
      raw: true,
    })) as unknown as Array<{ dateBucket: string; alertType: string; count: string }>;

    const byKey = new Map<
      string,
      {
        label: string;
        counts: Record<string, number>;
      }
    >();

    // Group by dateBucket and and sum the counts by alertType
    for (const row of rows) {
      const key = row.dateBucket;
      // const label = this.formatDateLabel(key, groupBy);
      if (!byKey.has(key)) {
        byKey.set(key, { label: key, counts: {} });
      }
      const bucket = byKey.get(key)!;
      bucket.counts[row.alertType] = parseInt(String(row.count), 10) || 0;
    }

    return Array.from(byKey.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([, { label, counts }]) => ({ date: label, ...counts }));
  }

  /**
   * Get alert counts grouped by deviceSn with device name. Filter by alertTime between from/to and user site.
   */
  async getAlertsCountByDevices(
    from: string,
    to: string,
    userSiteId?: string,
    userCicSiteId?: number,
  ): Promise<Array<{ id: string; name: string; count: number }>> {
    const where: any = {
      alertTime: { [Op.between]: [new Date(from), new Date(to)] },
    };
    if (userSiteId) {
      where.siteId = userSiteId;
    } else if (userCicSiteId !== undefined && userCicSiteId !== null) {
      where.cicSiteId = userCicSiteId;
    } else {
      throw new BadRequestException('User must have siteId or cicSiteId');
    }
    const rows = (await this.alertModel.findAll({
      where,
      attributes: [
        [Sequelize.fn('COUNT', Sequelize.col('id')), 'count'],
        'deviceSn',
      ],
      group: ['deviceSn'],
      raw: true,
    })) as unknown as { deviceSn: string; count: string }[];
    const deviceSns = rows.map((r) => r.deviceSn);
    const devices =
      deviceSns.length > 0
        ? await this.deviceModel.findAll({
          where: { deviceSn: deviceSns },
          attributes: ['deviceSn', 'deviceName'],
          raw: true,
        })
        : [];
    const nameBySn = new Map(
      (devices as { deviceSn: string; deviceName: string }[]).map((d) => [d.deviceSn, d.deviceName]),
    );
    return rows.map((r) => ({
      id: r.deviceSn,
      name: nameBySn.get(r.deviceSn) ?? r.deviceSn,
      count: parseInt(String(r.count), 10) || 0,
    }));
  }

  // ---------------------------------------------------------------------------
  // ECMP UI-compatible methods — return IDetection shape
  // ---------------------------------------------------------------------------

  private mapAlertStatusToApproved(alertStatus: number): string {
    return alertStatus === 0 ? 'no' : 'yes';
  }

  private toDetectionShape(
    alert: AiMonitoringDeviceAlert,
    monitor?: Monitor | null,
    engineDetail?: Engine | null,
  ): object {
    return {
      id: alert.alertId,
      timestamp: alert.alertTime,
      approved: this.mapAlertStatusToApproved(alert.alertStatus),
      alert: true,
      monitor_id: alert.deviceSn,
      engine: alert.alertType,
      image_url: (alert.metadata as any)?.imageUrl ?? '',
      video_url: alert.videoUrl ?? '',
      seq_no: alert.seqNo ?? '',
      status: alert.detectionStatus ?? 'completed',
      reason: alert.reason ?? '',
      zone: alert.zone ?? null,
      attributes: alert.attributes ?? null,
      license_plate: alert.licensePlate ?? '',
      type: alert.detectionType ?? '',
      unread: alert.unread ?? false,
      approved_by: alert.approvedBy ?? '',
      cover_closed: alert.coverClosed ?? false,
      alert_level: alert.alertLevel,
      alert_message: alert.alertMessage,
      created_at: alert.createdAt,
      updated_at: alert.updatedAt,
      monitor: monitor
        ? { id: monitor.id, name: monitor.name, status: (monitor as any).status ?? null }
        : null,
      engineDetail: engineDetail
        ? {
            id: engineDetail.id,
            name: engineDetail.name,
            color: engineDetail.color,
            title: engineDetail.title,
            show_on_home: engineDetail.show_on_home,
          }
        : null,
    };
  }

  /**
   * GET /api/detection — paginated list in ECMP IDetection shape
   */
  async findAllAsDetections(
    company_code: string,
    query: GetDetectionQueryDto = {},
  ): Promise<object> {
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 20;
    const offset = (page - 1) * limit;

    const where: any = { siteId: company_code };

    if (query.monitor_id) {
      const monitorIds = query.monitor_id.split(',').filter(Boolean);
      if (monitorIds.length === 1) {
        where.deviceSn = monitorIds[0];
      } else if (monitorIds.length > 1) {
        where.deviceSn = { [Op.in]: monitorIds };
      }
    }

    if (query.engine) {
      const engines = query.engine.split(',').filter(Boolean);
      where.alertType = {
        [Op.and]: [{ [Op.in]: engines }, { [Op.ne]: 'unstable-stream' }],
      };
    } else {
      where.alertType = { [Op.ne]: 'unstable-stream' };
    }

    if (query.approved !== undefined) {
      where.alertStatus =
        query.approved === 'no'
          ? AlertStatus.UNPROCESSED
          : { [Op.in]: [AlertStatus.PROCESSING, AlertStatus.PROCESSED] };
    }

    if (query.status) {
      const statuses = query.status.split(',').filter(Boolean);
      where.detectionStatus = statuses.length === 1 ? statuses[0] : { [Op.in]: statuses };
    }

    if (query.period_from || query.period_to) {
      where.alertTime = {};
      if (query.period_from) where.alertTime[Op.gte] = new Date(query.period_from);
      if (query.period_to) where.alertTime[Op.lte] = new Date(query.period_to);
    }

    const order: any[] = [['alertTime', query.order === 'ASC' ? 'ASC' : 'DESC']];

    const { rows, count } = await this.alertModel.findAndCountAll({ where, limit, offset, order });

    // Batch-fetch monitors and engines for the page
    const monitorIds = [...new Set(rows.map((a) => a.deviceSn).filter(Boolean))];
    const engineIds = [...new Set(rows.map((a) => a.alertType).filter(Boolean))];
    const [monitors, engines] = await Promise.all([
      monitorIds.length
        ? this.monitorModel.findAll({ where: { id: { [Op.in]: monitorIds } }, raw: true })
        : Promise.resolve([]),
      engineIds.length
        ? this.engineModel.findAll({ where: { id: { [Op.in]: engineIds } }, raw: true })
        : Promise.resolve([]),
    ]);
    const monitorMap = Object.fromEntries(monitors.map((m) => [m.id, m]));
    const engineMap = Object.fromEntries(engines.map((e) => [e.id, e]));

    return {
      totalCount: count,
      data: rows.map((a) =>
        this.toDetectionShape(a, monitorMap[a.deviceSn], engineMap[a.alertType]),
      ),
      page: page - 1,
    };
  }

  /**
   * GET /api/detection/:id — single detection by alertId
   */
  async findOneAsDetection(alertId: string, company_code: string): Promise<object> {
    const alert = await this.alertModel.findOne({ where: { alertId, siteId: company_code } });
    if (!alert) throw new NotFoundException(`Detection ${alertId} not found`);
    return this.toDetectionShape(alert);
  }

  /**
   * GET /api/detection/unauthenticated/:id — public, no auth
   */
  async findPublicDetection(alertId: string): Promise<object> {
    const alert = await this.alertModel.findOne({ where: { alertId } });
    if (!alert) throw new NotFoundException(`Detection ${alertId} not found`);
    return this.toDetectionShape(alert);
  }

  /**
   * PUT /api/detection/:id — update detection fields
   */
  async updateDetection(alertId: string, company_code: string, body: any): Promise<object> {
    const alert = await this.alertModel.findOne({ where: { alertId, siteId: company_code } });
    if (!alert) throw new NotFoundException(`Detection ${alertId} not found`);

    const updates: Partial<AiMonitoringDeviceAlert> = {};
    if (body.approved !== undefined)
      updates.alertStatus = body.approved === 'no' ? AlertStatus.UNPROCESSED : AlertStatus.PROCESSING;
    if (body.reason !== undefined) updates.reason = body.reason;
    if (body.unread !== undefined) updates.unread = body.unread;
    if (body.approved_by !== undefined) updates.approvedBy = body.approved_by;
    if (body.status !== undefined) updates.detectionStatus = body.status;
    if (body.type !== undefined) updates.detectionType = body.type;
    if (body.cover_closed !== undefined) updates.coverClosed = body.cover_closed;

    await alert.update(updates);
    return this.toDetectionShape(alert);
  }

  /**
   * PATCH /api/detection/multiple — bulk update approved status
   */
  async bulkUpdateDetections(
    ids: string[],
    status: string,
    company_code: string,
  ): Promise<object[]> {
    if (!Array.isArray(ids) || ids.length === 0) {
      throw new BadRequestException('ids must be a non-empty array');
    }
    const alertStatus = status === 'no' ? AlertStatus.UNPROCESSED : AlertStatus.PROCESSING;
    await this.alertModel.update(
      { alertStatus },
      { where: { alertId: { [Op.in]: ids }, siteId: company_code } },
    );
    const updated = await this.alertModel.findAll({
      where: { alertId: { [Op.in]: ids }, siteId: company_code },
    });
    return updated.map((a) => this.toDetectionShape(a));
  }

  /**
   * DELETE /api/detection/:id
   */
  async deleteDetection(alertId: string, company_code: string): Promise<void> {
    const alert = await this.alertModel.findOne({ where: { alertId, siteId: company_code } });
    if (!alert) throw new NotFoundException(`Detection ${alertId} not found`);
    await alert.destroy();
  }
}
