import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { Worker } from 'src/database/models/worker.model';

@Injectable()
export class WorkersService {
  constructor(@InjectModel(Worker) private readonly workerModel: typeof Worker) {}

  async findAll(siteId: string, q?: string, page = 1, limit = 20) {
    const where: any = { company_code: siteId };
    if (q) {
      where[Op.or] = [
        { name: { [Op.like]: `%${q}%` } },
        { phone: { [Op.like]: `%${q}%` } },
      ];
    }
    return this.workerModel.findAndCountAll({
      where,
      order: [['name', 'ASC']],
      limit,
      offset: (page - 1) * limit,
    });
  }

  async findOne(id: string) {
    return this.workerModel.findByPk(id);
  }

  async create(siteId: string, body: any) {
    return this.workerModel.create({ ...body, company_code: siteId });
  }

  async update(id: string, body: any) {
    return this.workerModel.update(body, { where: { id } });
  }

  async remove(id: string) {
    return this.workerModel.destroy({ where: { id } });
  }
}
