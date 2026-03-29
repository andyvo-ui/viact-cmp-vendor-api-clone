import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { UserNotification } from 'src/database/models/user-notification.model';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectModel(UserNotification)
    private readonly model: typeof UserNotification,
  ) {}

  async findAll(filters: {
    user_id?: string;
    company_code?: string;
    unread?: boolean;
  }, paginate?: { limit?: number; offset?: number }) {
    const where: any = {};
    if (filters.user_id) where.user_id = filters.user_id;
    if (filters.company_code) where.company_code = filters.company_code;
    if (filters.unread !== undefined) where.unread = filters.unread;

    return this.model.findAll({
      where,
      order: [['created_at', 'DESC']],
      limit: paginate?.limit,
      offset: paginate?.offset,
    });
  }

  async count(filters: { user_id?: string; company_code?: string; unread?: boolean }) {
    const where: any = {};
    if (filters.user_id) where.user_id = filters.user_id;
    if (filters.company_code) where.company_code = filters.company_code;
    if (filters.unread !== undefined) where.unread = filters.unread;
    return this.model.count({ where });
  }

  async markRead(ids: string[]) {
    return this.model.update(
      { unread: false, readed_at: new Date() },
      { where: { id: { [Op.in]: ids } } },
    );
  }

  async markAllRead(filters: { user_id?: string; company_code?: string }) {
    const where: any = { unread: true };
    if (filters.user_id) where.user_id = filters.user_id;
    if (filters.company_code) where.company_code = filters.company_code;
    return this.model.update({ unread: false, readed_at: new Date() }, { where });
  }
}
