import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op, fn, col, literal, Sequelize } from 'sequelize';
import { IncidentLog, IncidentLogType, IncidentLogSeverity } from 'src/database/models/incident-log.model';
import { IncidentLogAttachment } from 'src/database/models/incident-log-attachment.model';
import { IncidentLogInvolve } from 'src/database/models/incident-log-involve.model';
import { CreateIncidentLogDto } from '../dto/create-incident-log.dto';
import { UpdateIncidentLogDto } from '../dto/update-incident-log.dto';
import { AddIncidentLogAttachmentDto } from '../dto/add-incident-log-attachment.dto';

@Injectable()
export class IncidentLogsService {
  constructor(
    @InjectModel(IncidentLog)
    private readonly incidentLogModel: typeof IncidentLog,
    @InjectModel(IncidentLogAttachment)
    private readonly incidentLogAttachmentModel: typeof IncidentLogAttachment,
    @InjectModel(IncidentLogInvolve)
    private readonly incidentLogInvolveModel: typeof IncidentLogInvolve,
  ) {}

  async createIncidentLog(
    data: CreateIncidentLogDto,
    siteId: string,
    created_by: string,
  ): Promise<IncidentLog> {
    const sequelize = this.incidentLogModel.sequelize;
    const t = await sequelize.transaction();
    try {
      const incidentLog = await this.incidentLogModel.create(
        {
          ...data,
          siteId,
          created_by,
        } as any,
        { transaction: t },
      );

      if (data.attachments?.length > 0) {
        await this.incidentLogAttachmentModel.bulkCreate(
          data.attachments.map((attachment: AddIncidentLogAttachmentDto) => ({
            ...attachment,
            incident_log_id: incidentLog.id,
            siteId,
            created_by,
          })) as any[],
          { transaction: t },
        );
      }

      if (data.users?.length > 0) {
        await this.incidentLogInvolveModel.bulkCreate(
          data.users.map((user_id: string) => ({
            incident_log_id: incidentLog.id,
            user_id,
          })) as any[],
          { transaction: t },
        );
      }

      await t.commit();

      return this.getIncidentLog(incidentLog.id, siteId);
    } catch (error) {
      await t.rollback();
      throw new InternalServerErrorException(error.message);
    }
  }

  async getIncidentLogs(
    page: number = 1,
    limit: number = 10,
    filters: {
      keyword?: string;
      type?: string;
      severity?: string;
      sort_by?: string;
      sort_type?: 'ASC' | 'DESC';
      siteId?: string;
    },
  ): Promise<{
    data: IncidentLog[];
    page: number;
    limit: number;
    maxPage: number;
  }> {
    return this.paginate(page, limit, filters);
  }

  async getIncidentLog(id: string, siteId: string): Promise<IncidentLog> {
    return this.incidentLogModel.findOne({
      where: { id, siteId },
      include: [IncidentLogAttachment, IncidentLogInvolve],
    });
  }

  async updateIncidentLog(
    id: string,
    data: UpdateIncidentLogDto,
    siteId: string,
  ): Promise<IncidentLog> {
    const incidentLog = await this.getIncidentLog(id, siteId);
    if (!incidentLog) {
      throw new BadRequestException('Incident log not found');
    }
    await incidentLog.update(data);
    return incidentLog;
  }

  async deleteIncidentLog(id: string, siteId: string): Promise<boolean> {
    const incidentLog = await this.getIncidentLog(id, siteId);
    if (!incidentLog) {
      throw new BadRequestException('Incident log not found');
    }
    await incidentLog.destroy();
    return true;
  }

  private async paginate(
    page: number,
    limit: number,
    filters: {
      keyword?: string;
      type?: string;
      severity?: string;
      sort_by?: string;
      sort_type?: 'DESC' | 'ASC';
      siteId?: string;
    },
  ): Promise<{
    data: IncidentLog[];
    page: number;
    limit: number;
    maxPage: number;
  }> {
    const { type, keyword, severity, sort_by, sort_type, siteId } = filters;
    if (page < 1 || limit < 1) {
      throw new BadRequestException('Invalid page or limit');
    }

    const offset = (page - 1) * limit;

    let order: any = [[sort_by || 'created_at', sort_type || 'DESC']];

    if (sort_by === 'severity') {
      order = [
        [
          literal(
            `CASE severity
              WHEN '${IncidentLogSeverity.High}' THEN 3
              WHEN '${IncidentLogSeverity.Medium}' THEN 2
              WHEN '${IncidentLogSeverity.Low}' THEN 1
            END`,
          ),
          sort_type || 'DESC',
        ],
      ];
    }

    const whereClause: any = {
      ...(siteId && { siteId }),
      ...(type && { type: { [Op.in]: type.split(',') } }),
      ...(severity && { severity }),
      ...(keyword && {
        [Op.or]: [
          { name: { [Op.like]: `%${keyword}%` } },
          { description: { [Op.like]: `%${keyword}%` } },
        ],
      }),
    };

    const [{ rows: data }, count] = await Promise.all([
      this.incidentLogModel.findAndCountAll({
        where: whereClause,
        order,
        offset,
        limit,
        include: [IncidentLogAttachment, IncidentLogInvolve],
      }),
      this.incidentLogModel.count({ where: whereClause }),
    ]);

    const maxPage = Math.ceil(count / limit);
    return { data, page, limit, maxPage };
  }

  async addIncidentLogAttachment(
    incident_log_id: string,
    addIncidentLogAttachmentDto: AddIncidentLogAttachmentDto,
    created_by: string,
    siteId: string,
  ): Promise<IncidentLog> {
    const incidentLog = await this.getIncidentLog(incident_log_id, siteId);
    if (!incidentLog) {
      throw new BadRequestException('Incident log not found');
    }

    await this.incidentLogAttachmentModel.create({
      ...addIncidentLogAttachmentDto,
      incident_log_id: incidentLog.id,
      siteId: incidentLog.siteId,
      created_by,
    } as any);

    return this.getIncidentLog(incident_log_id, siteId);
  }

  async removeIncidentLogAttachment(
    incident_log_id: string,
    attachment_id: string,
    siteId: string,
  ): Promise<boolean> {
    await this.incidentLogAttachmentModel.destroy({
      where: { incident_log_id, id: attachment_id, siteId },
    });
    return true;
  }

  async involveUser(
    incident_log_id: string,
    user_id: string,
  ): Promise<IncidentLogInvolve> {
    return this.incidentLogInvolveModel.create({
      incident_log_id,
      user_id,
    } as any);
  }

  async removeInvolveUser(
    incident_log_id: string,
    user_id: string,
  ): Promise<boolean> {
    await this.incidentLogInvolveModel.destroy({
      where: { incident_log_id, user_id },
    });
    return true;
  }

  async getStatisticLatest30DaysGroupByType(siteId: string) {
    const rs = await this.incidentLogModel.findAll({
      where: {
        siteId,
        created_at: {
          [Op.gte]: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        },
      },
      group: ['type'],
      attributes: ['type', [fn('COUNT', col('type')), 'count']],
    });

    const defaultTypes = Object.values(IncidentLogType).filter(
      (type) => !rs.some((item) => item.type === type),
    );

    return [
      ...rs,
      ...defaultTypes.map((type) => ({ type, count: 0 })),
    ];
  }

  async getStatisticGroupByDateAndType(
    siteId: string,
    from: Date,
    to: Date,
    timezone: string = 'Asia/Hong_Kong',
  ): Promise<{ date: string; [key: string]: any }[]> {
    const diffMs = to.getTime() - from.getTime();
    const is24Hours = diffMs <= 24 * 60 * 60 * 1000;
    const dateFormat = is24Hours ? '%Y-%m-%d %H:00' : '%Y-%m-%d';

    const rs = await this.incidentLogModel.findAll({
      where: {
        siteId,
        incident_date: {
          [Op.gte]: from,
          [Op.lte]: to,
        },
      },
      group: ['incident_date', 'type'],
      attributes: [
        [
          fn(
            'DATE_FORMAT',
            fn('CONVERT_TZ', col('incident_date'), 'UTC', timezone),
            dateFormat,
          ),
          'date',
        ],
        'type',
        [fn('COUNT', col('type')), 'count'],
      ],
    });

    const rsGroupByDate = rs.reduce<{ date: string; [key: string]: any }[]>(
      (acc, item) => {
        const raw = item.toJSON() as any;
        const { date, type, count } = raw;
        const foundIndex = acc.findIndex((e) => e.date === date);
        if (foundIndex < 0) {
          acc.push({ date, [type]: Number(count) });
        } else {
          if (acc[foundIndex][type] === undefined) {
            acc[foundIndex][type] = Number(count);
          } else {
            acc[foundIndex][type] = acc[foundIndex][type] + Number(count);
          }
        }
        return acc;
      },
      [],
    );

    // Build full time series skeleton
    const fullSeries = this.generateEmptyDataChart(from, to, is24Hours, timezone);

    return fullSeries.map((d) => {
      const match = rsGroupByDate.find((e) => e.date === d.date);
      return match ? { ...d, ...match } : d;
    });
  }

  private generateEmptyDataChart(
    from: Date,
    to: Date,
    is24Hours: boolean,
    timezone: string,
  ): { date: string; [key: string]: any }[] {
    const baseData = Object.values(IncidentLogType).reduce<Record<string, number>>(
      (acc, type) => {
        acc[type] = 0;
        return acc;
      },
      {},
    );

    const result: { date: string; [key: string]: any }[] = [];
    const current = new Date(from);

    const formatDate = (d: Date): string => {
      // Format using UTC offsets for the given timezone via Intl.DateTimeFormat
      if (is24Hours) {
        const parts = new Intl.DateTimeFormat('en-CA', {
          timeZone: timezone,
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          hour12: false,
        }).formatToParts(d);
        const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '00';
        return `${get('year')}-${get('month')}-${get('day')} ${get('hour')}:00`;
      } else {
        return new Intl.DateTimeFormat('en-CA', {
          timeZone: timezone,
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
        }).format(d);
      }
    };

    const seen = new Set<string>();
    while (current <= to) {
      const dateStr = formatDate(current);
      if (!seen.has(dateStr)) {
        seen.add(dateStr);
        result.push({ ...baseData, date: dateStr });
      }
      if (is24Hours) {
        current.setTime(current.getTime() + 60 * 60 * 1000); // +1 hour
      } else {
        current.setDate(current.getDate() + 1); // +1 day
      }
    }

    return result;
  }
}
