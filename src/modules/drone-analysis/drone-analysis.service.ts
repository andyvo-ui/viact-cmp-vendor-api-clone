import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op, Sequelize } from 'sequelize';
import { v4 as uuidv4 } from 'uuid';
import { DroneVideo } from 'src/database/models/drone-video.model';
import { DroneVideoSettings } from 'src/database/models/drone-video-settings.model';
import { Monitor } from 'src/database/models/monitor.model';
import { Detection } from 'src/database/models/detection.model';

@Injectable()
export class DroneAnalysisService {
  constructor(
    @InjectModel(DroneVideo) private droneVideoModel: typeof DroneVideo,
    @InjectModel(DroneVideoSettings) private droneVideoSettingsModel: typeof DroneVideoSettings,
    @InjectModel(Monitor) private monitorModel: typeof Monitor,
    @InjectModel(Detection) private detectionModel: typeof Detection,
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
    const monitorWhere: any = { company_code: companyCode, is_drone_video: true };
    const droneVideoWhere: any = {};

    if (status) droneVideoWhere.status = status;
    if (text_search) {
      monitorWhere[Op.or] = [
        { name: { [Op.like]: `%${text_search}%` } },
        { description: { [Op.like]: `%${text_search}%` } },
      ];
    }
    if (period_from && period_to) {
      droneVideoWhere.file_created_at = { [Op.between]: [new Date(period_from), new Date(period_to)] };
    }

    const { rows, count } = await this.droneVideoModel.findAndCountAll({
      attributes: {
        include: [
          [
            Sequelize.literal(
              `(SELECT COUNT(*) FROM detections WHERE detections.monitor_id = DroneVideo.monitor_id AND detections.approved = 'yes')`,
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
      where: droneVideoWhere,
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

  async getDroneVideoById(monitorId: string, companyCode: string) {
    const v: any = await this.droneVideoModel.findOne({
      attributes: {
        include: [
          [
            Sequelize.literal(
              `(SELECT COUNT(*) FROM detections WHERE detections.monitor_id = DroneVideo.monitor_id AND detections.approved = 'yes')`,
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
          where: { company_code: companyCode, is_drone_video: true },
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

  async getVideosByMonitorIds(monitorIds: string[], companyCode: string) {
    const monitors = await this.monitorModel.findAll({
      where: { id: { [Op.in]: monitorIds }, company_code: companyCode, is_drone_video: true },
      attributes: ['id'],
    });
    const validIds = monitors.map((m) => m.id);

    const videos = await this.droneVideoModel.findAll({
      where: { monitor_id: { [Op.in]: validIds } },
    });

    return monitorIds.map((id) => videos.find((v) => v.monitor_id === id) || null);
  }

  async getVideosStatus(body: { monitor_ids: string[] }, companyCode: string) {
    const { monitor_ids } = body;

    const monitors = await this.monitorModel.findAll({
      where: { id: { [Op.in]: monitor_ids }, company_code: companyCode },
      attributes: ['id'],
    });
    const validIds = new Set(monitors.map((m) => m.id));

    const videos = await this.droneVideoModel.findAll({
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

    const monitor = await this.monitorModel.create({
      id: monitorId,
      name: body.name,
      company_code: companyCode,
      description: body.description || '',
      is_drone_video: true,
      status: 'CONNECTED',
      snapshot: body.snapshot_url,
      snapshot_created_at: new Date(),
      engines: body.engines || [],
    } as any);

    const droneVideo = await this.droneVideoModel.create({
      monitor_id: monitorId,
      video_url: body.video_url,
      srt_url: body.srt_url || '',
      video_duration: body.video_duration || 0,
      video_size: body.video_size || 0,
      file_created_at: body.file_created_at || new Date(),
      status: 'ai_processing',
    } as any);

    return { monitor, droneVideo };
  }

  async deleteByMonitorId(monitorId: string, companyCode: string) {
    const monitor = await this.monitorModel.findOne({
      where: { id: monitorId, company_code: companyCode },
    });
    if (!monitor) return false;

    await this.droneVideoModel.destroy({ where: { monitor_id: monitorId } });
    await this.monitorModel.destroy({ where: { id: monitorId } });
    return true;
  }

  async updateWebODMTasksProgress(monitorId: string, companyCode: string, body: any) {
    const monitor = await this.monitorModel.findOne({
      where: { id: monitorId, company_code: companyCode },
    });
    if (!monitor) return null;

    await this.droneVideoModel.update(
      { webodm_tasks_progress: body.webodm_tasks_progress, progress_percentage: body.progress_percentage },
      { where: { monitor_id: monitorId } },
    );
    return this.droneVideoModel.findOne({ where: { monitor_id: monitorId } });
  }

  async getSelectedEngines(companyCode: string) {
    const settings = await this.droneVideoSettingsModel.findOne({ where: { company_code: companyCode } });
    return settings?.engines || [];
  }

  async getDetections(query: any, companyCode: string) {
    const { monitor_id, approved, status, period_from, period_to } = query;

    // Resolve monitor IDs scoped to company
    const monitorWhere: any = { company_code: companyCode, is_drone_video: true };
    if (monitor_id) {
      const ids = Array.isArray(monitor_id) ? monitor_id : [monitor_id];
      if (ids.length) monitorWhere.id = { [Op.in]: ids };
    }

    const monitors = await this.monitorModel.findAll({ where: monitorWhere, attributes: ['id'] });
    const monitorIds = monitors.map((m) => m.id);

    const detectionWhere: any = { monitor_id: { [Op.in]: monitorIds } };
    if (approved) detectionWhere.approved = approved;
    if (status) detectionWhere.status = status;
    if (period_from && period_to) {
      detectionWhere.timestamp = { [Op.between]: [new Date(period_from), new Date(period_to)] };
    }

    const rows = await this.detectionModel.findAll({
      where: detectionWhere,
      order: [['timestamp', 'DESC']],
    });

    return rows.map((d: any) => ({
      id: d.id,
      monitor_id: d.monitor_id,
      timestamp: d.timestamp,
      image_url: d.image_url,
      video_url: d.video_url,
      approved: d.approved,
      engine: d.engine,
      status: d.status,
      attributes: d.attributes,
      gps: d.attributes?.gps || null,
      video_span: d.attributes?.video_span || null,
    }));
  }
}
