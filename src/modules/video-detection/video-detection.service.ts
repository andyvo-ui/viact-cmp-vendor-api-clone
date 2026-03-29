import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op, Sequelize } from 'sequelize';
import { v4 as uuidv4 } from 'uuid';
import { MonitorVideo } from 'src/database/models/monitor-video.model';
import { Monitor } from 'src/database/models/monitor.model';
import { Detection } from 'src/database/models/detection.model';
import { VideoDetectionSettings, EngineConfig } from 'src/database/models/video-detection-settings.model';

@Injectable()
export class VideoDetectionService {
  constructor(
    @InjectModel(MonitorVideo) private monitorVideoModel: typeof MonitorVideo,
    @InjectModel(Monitor) private monitorModel: typeof Monitor,
    @InjectModel(Detection) private detectionModel: typeof Detection,
    @InjectModel(VideoDetectionSettings) private videoSettingsModel: typeof VideoDetectionSettings,
  ) {}

  async getMonitorVideos(query: any, companyCode: string) {
    const {
      text_search,
      page = 1,
      limit = 10,
      sort_by = 'created_at',
      sort_order = 'DESC',
      status,
      period_from,
      period_to,
    } = query;

    const offset = (Number(page) - 1) * Number(limit);
    const monitorWhere: any = { company_code: companyCode, is_video: true };
    const monitorVideoWhere: any = {};

    if (status) monitorVideoWhere.status = status;
    if (text_search) {
      monitorWhere[Op.or] = [
        { name: { [Op.like]: `%${text_search}%` } },
        { description: { [Op.like]: `%${text_search}%` } },
      ];
    }
    if (period_from && period_to) {
      monitorVideoWhere.file_created_at = { [Op.between]: [new Date(period_from), new Date(period_to)] };
    }

    const { rows, count } = await this.monitorVideoModel.findAndCountAll({
      attributes: {
        include: [
          [
            Sequelize.literal(
              `(SELECT COUNT(*) FROM detections WHERE detections.monitor_id = MonitorVideo.monitor_id AND detections.approved = 'yes')`,
            ),
            'detections_count',
          ],
        ],
      },
      include: [
        {
          model: Monitor,
          as: 'monitor',
          where: monitorWhere,
          required: true,
          attributes: ['id', 'name', 'description', 'location', 'snapshot', 'snapshot_created_at', 'engines', 'engines_require_approval'],
        },
      ],
      where: monitorVideoWhere,
      order: [[sort_by, sort_order]],
      limit: Number(limit),
      offset,
      distinct: true,
      subQuery: false,
    } as any);

    const data = rows.map((v: any) => ({
      monitor_id: v.monitor_id,
      name: v.monitor?.name,
      description: v.monitor?.description,
      location: v.monitor?.location,
      snapshot: v.monitor?.snapshot,
      snapshot_created_at: v.monitor?.snapshot_created_at,
      engines: v.monitor?.engines,
      engines_require_approval: v.monitor?.engines_require_approval,
      video_url: v.video_url,
      srt_url: v.srt_url,
      video_duration: v.video_duration,
      video_size: v.video_size,
      file_created_at: v.file_created_at,
      status: v.status,
      error_message: v.error_message,
      created_at: v.created_at,
      updated_at: v.updated_at,
      detections_count: parseInt((v as any).dataValues?.detections_count || '0', 10),
      estimated_completion_at: v.estimated_completion_at || null,
      progress_percentage: v.progress_percentage || 0,
      webodm_tasks_progress: v.webodm_tasks_progress || null,
      optimized_video_url: v.optimized_video_url || null,
    }));

    return {
      data,
      total: count,
      page: Number(page),
      limit: Number(limit),
      total_pages: Math.ceil(count / Number(limit)),
    };
  }

  async getMonitorVideoById(monitorId: string, companyCode: string) {
    const v: any = await this.monitorVideoModel.findOne({
      attributes: {
        include: [
          [
            Sequelize.literal(
              `(SELECT COUNT(*) FROM detections WHERE detections.monitor_id = MonitorVideo.monitor_id AND detections.approved = 'yes')`,
            ),
            'detections_count',
          ],
        ],
      },
      where: { monitor_id: monitorId },
      include: [
        {
          model: Monitor,
          as: 'monitor',
          where: { company_code: companyCode, is_video: true },
          required: true,
          attributes: ['id', 'name', 'description', 'location', 'snapshot', 'snapshot_created_at', 'engines'],
        },
      ],
    } as any);

    if (!v) return null;

    return {
      monitor_id: v.monitor_id,
      name: v.monitor?.name,
      description: v.monitor?.description,
      location: v.monitor?.location,
      snapshot: v.monitor?.snapshot,
      snapshot_created_at: v.monitor?.snapshot_created_at,
      engines: v.monitor?.engines,
      video_url: v.video_url,
      srt_url: v.srt_url,
      video_duration: v.video_duration,
      video_size: v.video_size,
      file_created_at: v.file_created_at,
      status: v.status,
      error_message: v.error_message,
      created_at: v.created_at,
      updated_at: v.updated_at,
      detections_count: parseInt((v as any).dataValues?.detections_count || '0', 10),
      estimated_completion_at: v.estimated_completion_at || null,
      progress_percentage: v.progress_percentage || 0,
      webodm_tasks_progress: v.webodm_tasks_progress || null,
      optimized_video_url: v.optimized_video_url || null,
    };
  }

  async getVideosStatus(body: { monitor_ids: string[] }, companyCode: string) {
    const { monitor_ids } = body;

    const monitors = await this.monitorModel.findAll({
      where: { id: { [Op.in]: monitor_ids }, company_code: companyCode },
      attributes: ['id'],
    });
    const validIds = new Set(monitors.map((m) => m.id));

    const videos = await this.monitorVideoModel.findAll({
      where: { monitor_id: { [Op.in]: Array.from(validIds) } },
      attributes: ['monitor_id', 'status', 'estimated_completion_at', 'progress_percentage', 'error_message', 'webodm_tasks_progress'],
    });

    const videoMap = new Map(videos.map((v) => [v.monitor_id, v]));

    return monitor_ids.map((id) => {
      const v = videoMap.get(id);
      if (!v) return null;
      return {
        monitor_id: v.monitor_id,
        status: v.status,
        estimated_completion_at: v.estimated_completion_at,
        progress_percentage: v.progress_percentage,
        error_message: v.error_message,
        webodm_tasks_progress: v.webodm_tasks_progress,
      };
    });
  }

  async createVideoWithMonitor(body: any, companyCode: string) {
    const monitorId = uuidv4();

    const settings = await this.videoSettingsModel.findOne({ where: { company_code: companyCode } });
    const engines = ((settings?.engines || []) as EngineConfig[]).map((e) => e.id);
    const enginesRequireApproval = ((settings?.engines || []) as EngineConfig[])
      .filter((e) => e.approval_required)
      .map((e) => e.id);

    const monitor = await this.monitorModel.create({
      id: monitorId,
      name: body.name,
      company_code: companyCode,
      description: body.description || '',
      is_video: true,
      status: 'CONNECTED',
      snapshot: body.snapshot_url,
      snapshot_created_at: new Date(),
      engines,
      engines_require_approval: enginesRequireApproval,
    } as any);

    const monitorVideo = await this.monitorVideoModel.create({
      monitor_id: monitorId,
      video_url: body.video_url,
      srt_url: body.srt_url || '',
      video_duration: body.video_duration || 0,
      video_size: body.video_size || 0,
      file_created_at: body.file_created_at || new Date(),
      status: 'ai_processing',
    } as any);

    return { monitor, monitorVideo };
  }

  async deleteByMonitorId(monitorId: string, companyCode: string) {
    const monitor = await this.monitorModel.findOne({
      where: { id: monitorId, company_code: companyCode },
    });
    if (!monitor) return false;

    await this.detectionModel.destroy({ where: { monitor_id: monitorId } });
    await this.monitorVideoModel.destroy({ where: { monitor_id: monitorId } });
    await this.monitorModel.destroy({ where: { id: monitorId } });
    return true;
  }

  async updateWebODMTasksProgress(monitorId: string, companyCode: string, body: any) {
    const monitor = await this.monitorModel.findOne({
      where: { id: monitorId, company_code: companyCode },
    });
    if (!monitor) return null;

    await this.monitorVideoModel.update(
      { webodm_tasks_progress: body.webodm_tasks_progress, progress_percentage: body.progress_percentage },
      { where: { monitor_id: monitorId } },
    );
    return this.monitorVideoModel.findOne({ where: { monitor_id: monitorId } });
  }

  async getDetections(siteId: string, query: any = {}, monitorId?: string) {
    const monitorWhere: any = { company_code: siteId, is_video: true };

    if (monitorId) {
      monitorWhere.id = monitorId;
    } else if (query.monitor_id) {
      const ids = Array.isArray(query.monitor_id) ? query.monitor_id : [query.monitor_id];
      monitorWhere.id = { [Op.in]: ids };
    }

    const monitors = await this.monitorModel.findAll({ where: monitorWhere, attributes: ['id'] });
    const monitorIds = monitors.map((m) => m.id);

    const detectionWhere: any = { monitor_id: { [Op.in]: monitorIds } };
    if (query.approved) detectionWhere.approved = query.approved;
    if (query.status) detectionWhere.status = query.status;
    if (query.period_from && query.period_to) {
      detectionWhere.timestamp = { [Op.between]: [new Date(query.period_from), new Date(query.period_to)] };
    }

    return this.detectionModel.findAll({
      where: detectionWhere,
      order: [['timestamp', 'DESC']],
    });
  }

  async getSelectedEngines(companyCode: string) {
    const settings = await this.videoSettingsModel.findOne({ where: { company_code: companyCode } });
    return settings?.engines || [];
  }

  async addEngine(companyCode: string, body: { id: string; approval_required?: boolean }) {
    let settings = await this.videoSettingsModel.findOne({ where: { company_code: companyCode } });
    if (!settings) {
      settings = await this.videoSettingsModel.create({ company_code: companyCode, engines: [] } as any);
    }
    const engines: EngineConfig[] = (settings.engines as EngineConfig[]) || [];
    if (!engines.find((e) => e.id === body.id)) {
      engines.push({ id: body.id, approval_required: body.approval_required || false });
    }
    await this.videoSettingsModel.update({ engines }, { where: { company_code: companyCode } });
    return { id: body.id, approval_required: body.approval_required || false };
  }

  async updateEngineSettings(engineId: string, companyCode: string, body: { approval_required?: boolean }) {
    const settings = await this.videoSettingsModel.findOne({ where: { company_code: companyCode } });
    if (!settings) return null;
    const engines: EngineConfig[] = (settings.engines as EngineConfig[]) || [];
    const engine = engines.find((e) => e.id === engineId);
    if (!engine) return null;
    engine.approval_required = body.approval_required ?? engine.approval_required;
    await this.videoSettingsModel.update({ engines }, { where: { company_code: companyCode } });
    return engine;
  }

  async removeEngine(engineId: string, companyCode: string) {
    const settings = await this.videoSettingsModel.findOne({ where: { company_code: companyCode } });
    if (!settings) return false;
    const engines: EngineConfig[] = ((settings.engines as EngineConfig[]) || []).filter((e) => e.id !== engineId);
    await this.videoSettingsModel.update({ engines }, { where: { company_code: companyCode } });
    return true;
  }
}
