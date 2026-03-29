import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { FrontendLog } from 'src/database/models/frontend-log.model';
import { CreateLogDto } from './dto/create-log.dto';
import { QueryLogDto } from './dto/query-log.dto';

/** Column definition shape expected by the front-end material-table. */
export interface TableColumn {
  title: string;
  field: string;
  render?: unknown;
}

/** Shape returned by GET /api/logger */
export interface LogTableResponse {
  rows: Record<string, unknown>[];
  columns: TableColumn[];
  options: Record<string, unknown>;
}

@Injectable()
export class LoggerApiService {
  constructor(
    @InjectModel(FrontendLog)
    private readonly frontendLogModel: typeof FrontendLog,
  ) {}

  /**
   * Return paginated log rows in the material-table format expected by the
   * front-end LogTable component.
   */
  async findAll(siteId: string, query: QueryLogDto): Promise<LogTableResponse> {
    const { type, from, to } = query;

    const where: Record<string, unknown> = { siteId };

    if (type) {
      where.type = type;
    }

    if (from || to) {
      const createdAtRange: Record<string, Date> = {};
      if (from) createdAtRange[Op.gte as unknown as string] = new Date(Number(from));
      if (to) createdAtRange[Op.lte as unknown as string] = new Date(Number(to));
      where['createdAt'] = createdAtRange;
    }

    const records = await this.frontendLogModel.findAll({
      where,
      order: [['createdAt', 'DESC']],
      limit: 1000,
    });

    const rows = records.map((r) => ({
      id: r.id,
      type: r.type,
      action: r.action,
      detectionId: r.detectionId,
      alertId: r.alertId,
      from: r.from,
      to: r.to,
      comment: r.comment,
      engine: r.engine,
      cameraId: r.cameraId,
      createdBy: r.createdBy,
      createdAt: r.createdAt,
    }));

    const columns = this.buildColumns(type);

    return {
      rows,
      columns,
      options: {
        exportButton: true,
        pageSize: 20,
        pageSizeOptions: [10, 20, 50, 100],
      },
    };
  }

  /**
   * Persist a new front-end activity log entry.
   */
  async create(
    siteId: string,
    username: string,
    dto: CreateLogDto,
  ): Promise<FrontendLog> {
    return this.frontendLogModel.create({
      siteId,
      type: dto.type,
      action: dto.action ?? null,
      detectionId: dto.detectionId ?? null,
      alertId: dto.alertId ?? null,
      from: dto.from ?? null,
      to: dto.to ?? null,
      comment: dto.comment ?? null,
      engine: dto.engine ?? null,
      cameraId: dto.cameraId ?? null,
      createdBy: username,
    } as Partial<FrontendLog>);
  }

  // ---------------------------------------------------------------------------
  // Private helpers
  // ---------------------------------------------------------------------------

  private buildColumns(type?: string): TableColumn[] {
    const base: TableColumn[] = [
      { title: 'Action', field: 'action' },
      { title: 'Created By', field: 'createdBy' },
      { title: 'Created At', field: 'createdAt' },
    ];

    if (type === 'comment_editing') {
      return [
        { title: 'Alert ID', field: 'alertId' },
        { title: 'Detection ID', field: 'detectionId' },
        { title: 'Comment', field: 'comment' },
        ...base,
      ];
    }

    if (type === 'status_editing') {
      return [
        { title: 'Alert ID', field: 'alertId' },
        { title: 'Detection ID', field: 'detectionId' },
        { title: 'From', field: 'from' },
        { title: 'To', field: 'to' },
        ...base,
      ];
    }

    if (type === 'zone_editing') {
      return [
        { title: 'Camera ID', field: 'cameraId' },
        { title: 'Engine', field: 'engine' },
        ...base,
      ];
    }

    // Generic / unknown type – show all meaningful fields
    return [
      { title: 'Type', field: 'type' },
      { title: 'Alert ID', field: 'alertId' },
      { title: 'Detection ID', field: 'detectionId' },
      { title: 'Camera ID', field: 'cameraId' },
      { title: 'Engine', field: 'engine' },
      { title: 'Comment', field: 'comment' },
      { title: 'From', field: 'from' },
      { title: 'To', field: 'to' },
      ...base,
    ];
  }
}
