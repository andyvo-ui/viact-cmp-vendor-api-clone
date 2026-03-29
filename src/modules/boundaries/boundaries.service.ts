import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { v4 as uuidv4 } from 'uuid';
import { DroneVideo } from 'src/database/models/drone-video.model';
import { Monitor } from 'src/database/models/monitor.model'; // needed for JOIN in DroneVideo query
import { Boundary } from 'src/database/models/boundary.model';
import { BoundaryAnnotation } from 'src/database/models/boundary-annotation.model';

@Injectable()
export class BoundariesService {
  constructor(
    @InjectModel(DroneVideo) private readonly droneVideoModel: typeof DroneVideo,
    @InjectModel(Boundary) private readonly boundaryModel: typeof Boundary,
    @InjectModel(BoundaryAnnotation) private readonly annotationModel: typeof BoundaryAnnotation,
  ) {}

  async getDroneVideos(query: {
    company_code?: string;
    name?: string;
    from_date?: string;
    to_date?: string;
    order_direction?: string;
    page?: number;
    limit?: number;
  }) {
    const {
      company_code,
      name,
      from_date,
      to_date,
      order_direction = 'DESC',
      page = 1,
      limit = 100,
    } = query;

    const monitorWhere: any = { is_drone_video: true };
    if (company_code) monitorWhere.siteId = company_code;
    if (name?.trim()) monitorWhere.name = { [Op.like]: `%${name.trim()}%` };

    const droneVideoWhere: any = {};
    if (from_date || to_date) {
      droneVideoWhere.created_at = {};
      if (from_date) droneVideoWhere.created_at[Op.gte] = new Date(from_date);
      if (to_date) droneVideoWhere.created_at[Op.lte] = new Date(to_date);
    }

    const pageNum = Number(page);
    const limitNum = Number(limit);

    const { rows, count } = await this.droneVideoModel.findAndCountAll({
      where: droneVideoWhere,
      include: [
        {
          model: Monitor,
          as: 'monitor',
          where: monitorWhere,
          required: true,
          attributes: ['id', 'name', 'siteId', 'snapshot'],
        },
      ],
      order: [['created_at', order_direction === 'ASC' ? 'ASC' : 'DESC']],
      limit: limitNum,
      offset: (pageNum - 1) * limitNum,
      distinct: true,
    } as any);

    const data = (rows as any[]).map((v) => ({
      id: v.monitor_id,
      name: v.monitor?.name,
      description: 'Overlapping Drone Video',
      datetime: v.file_created_at ? new Date(v.file_created_at) : new Date(v.created_at),
      type: 'drone',
      created_by: 'System',
      metadata: {
        video_detection_detail: {
          monitor_id: v.monitor_id,
          monitor_name: v.monitor?.name,
          video_url: v.video_url,
          video_duration: v.video_duration,
          video_size: v.video_size,
          snapshot_url: v.monitor?.snapshot,
          file_created_at: v.file_created_at,
          status: v.status,
          created_at: v.created_at,
        },
        detections: [],
      },
      company_code: v.monitor?.siteId || company_code || '',
      source_type: 'drone',
    }));

    return {
      company_code: company_code || '',
      total: count,
      page: pageNum,
      limit: limitNum,
      total_pages: Math.ceil(count / limitNum),
      from_date: from_date || '',
      to_date: to_date || '',
      data,
    };
  }

  async getBoundaries(query: any, companyCode: string) {
    const { page = 1, limit = 100, type, engine } = query;
    const resolvedCompany = query.company_code || companyCode;
    const offset = (Number(page) - 1) * Number(limit);
    const where: any = { company_code: resolvedCompany };
    if (type) where.type = type;
    if (engine) where.engine = engine;

    const { rows, count } = await this.boundaryModel.findAndCountAll({
      where,
      order: [['created_at', 'DESC']],
      limit: Number(limit),
      offset,
      distinct: true,
    });

    return {
      data: rows,
      total: count,
      page: Number(page),
      limit: Number(limit),
      total_pages: Math.ceil(count / Number(limit)),
    };
  }

  async getBoundaryById(id: string, companyCode: string) {
    const boundary = await this.boundaryModel.findOne({ where: { id, company_code: companyCode } });
    if (!boundary) return null;
    const annotations = await this.annotationModel.findAll({
      where: { company_code: companyCode },
    });
    return { ...boundary.toJSON(), annotations };
  }

  async createBoundary(body: any, companyCode: string) {
    return this.boundaryModel.create({
      id: uuidv4(),
      company_code: companyCode,
      name: body.name,
      type: body.type,
      engine: body.engine,
      location: body.location,
      metadata: body.metadata,
    } as any);
  }

  async updateBoundary(id: string, body: any, companyCode: string) {
    const [count] = await this.boundaryModel.update(
      {
        ...(body.name !== undefined && { name: body.name }),
        ...(body.type !== undefined && { type: body.type }),
        ...(body.engine !== undefined && { engine: body.engine }),
        ...(body.location !== undefined && { location: body.location }),
        ...(body.metadata !== undefined && { metadata: body.metadata }),
      },
      { where: { id, company_code: companyCode } },
    );
    return [count];
  }

  async getAnnotations(query: any, companyCode: string) {
    const {
      page = 1,
      limit = 100,
      size, // FE may send "size" instead of "limit"
      type,
      types, // plural, comma-separated — takes precedence over type
      name,
      datetime_from,
      datetime_to,
      order_by = 'datetime',
      order_direction = 'DESC',
    } = query;

    const resolvedLimit = Number(size || limit);
    const resolvedCompany = query.company_code || companyCode;
    const offset = (Number(page) - 1) * resolvedLimit;
    const where: any = { company_code: resolvedCompany };

    // name filter (partial match; ignore empty string)
    if (name?.trim()) {
      where.name = { [Op.like]: `%${name.trim()}%` };
    }

    // type filter: types (plural CSV) takes precedence over single type
    if (types) {
      const typeList = types
        .split(',')
        .map((t: string) => t.trim())
        .filter(Boolean);
      if (typeList.length === 1) {
        where.type = typeList[0];
      } else if (typeList.length > 1) {
        where.type = { [Op.in]: typeList };
      }
    } else if (type) {
      where.type = type;
    }

    // datetime filter — always applied; defaults to last 7 days when not provided
    const to = datetime_to
      ? new Date(datetime_to)
      : (() => {
          const d = new Date();
          d.setUTCHours(23, 59, 59, 999);
          return d;
        })();
    const from = datetime_from
      ? new Date(datetime_from)
      : new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    where.datetime = { [Op.gte]: from, [Op.lte]: to };

    // safe order_by — only allow known columns
    const safeOrderBy = ['datetime', 'name', 'created_at'].includes(order_by)
      ? order_by
      : 'datetime';
    const safeOrderDir = order_direction?.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    const { rows, count } = await this.annotationModel.findAndCountAll({
      where,
      order: [[safeOrderBy, safeOrderDir]],
      limit: resolvedLimit,
      offset,
      distinct: true,
    });

    return {
      data: rows,
      total: count,
      page: Number(page),
      limit: resolvedLimit,
      total_pages: Math.ceil(count / resolvedLimit),
    };
  }

  async getAnnotationsByIds(ids: string[]) {
    return this.annotationModel.findAll({ where: { id: { [Op.in]: ids } } });
  }

  async getAnnotationById(id: string) {
    return this.annotationModel.findOne({ where: { id } });
  }

  async createAnnotation(body: any, companyCode: string) {
    return this.annotationModel.create({
      id: uuidv4(),
      company_code: companyCode,
      name: body.name,
      description: body.description,
      datetime: body.datetime ? new Date(body.datetime) : new Date(),
      type: body.type,
      created_by: body.created_by,
      metadata: body.metadata,
      latitude: body.latitude,
      longitude: body.longitude,
      coordinates: body.coordinates,
    } as any);
  }

  async updateAnnotation(id: string, body: any) {
    const [count] = await this.annotationModel.update(
      {
        ...(body.name !== undefined && { name: body.name }),
        ...(body.description !== undefined && { description: body.description }),
        ...(body.datetime !== undefined && {
          datetime: body.datetime ? new Date(body.datetime) : null,
        }),
        ...(body.type !== undefined && { type: body.type }),
        ...(body.metadata !== undefined && { metadata: body.metadata }),
        ...(body.latitude !== undefined && { latitude: body.latitude }),
        ...(body.longitude !== undefined && { longitude: body.longitude }),
        ...(body.coordinates !== undefined && { coordinates: body.coordinates }),
      },
      { where: { id } },
    );
    return [count];
  }

  async deleteAnnotation(id: string) {
    await this.annotationModel.destroy({ where: { id } });
    return { message: 'Annotation deleted successfully' };
  }

  async getBoundaryAnnotations(boundaryId: string, query: any, companyCode: string) {
    const boundary = await this.boundaryModel.findOne({
      where: { id: boundaryId, company_code: companyCode },
    });
    if (!boundary) return { data: [], total: 0 };

    const {
      page = 1,
      limit = 100,
      types,
      type,
      name,
      datetime_from,
      datetime_to,
      order_by = 'datetime',
      order_direction = 'DESC',
    } = query;

    const where: any = { company_code: companyCode };
    if (name?.trim()) where.name = { [Op.like]: `%${name.trim()}%` };

    if (types) {
      const typeList = types
        .split(',')
        .map((t: string) => t.trim())
        .filter(Boolean);
      if (typeList.length === 1) where.type = typeList[0];
      else if (typeList.length > 1) where.type = { [Op.in]: typeList };
    } else if (type) {
      where.type = type;
    }

    if (datetime_from || datetime_to) {
      where.datetime = {};
      if (datetime_from) where.datetime[Op.gte] = new Date(datetime_from);
      if (datetime_to) where.datetime[Op.lte] = new Date(datetime_to);
    }

    const safeOrderBy = ['datetime', 'name', 'created_at'].includes(order_by)
      ? order_by
      : 'datetime';
    const offset = (Number(page) - 1) * Number(limit);

    const { rows, count } = await this.annotationModel.findAndCountAll({
      where,
      order: [[safeOrderBy, order_direction?.toUpperCase() === 'ASC' ? 'ASC' : 'DESC']],
      limit: Number(limit),
      offset,
    });

    return {
      data: rows,
      total: count,
      page: Number(page),
      limit: Number(limit),
      total_pages: Math.ceil(count / Number(limit)),
    };
  }
}
