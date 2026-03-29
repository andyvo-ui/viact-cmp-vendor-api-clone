import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Floor } from 'src/database/models/floor.model';

@Injectable()
export class FloorsService {
  constructor(@InjectModel(Floor) private floorModel: typeof Floor) {}

  async findAll(siteId: string, page = 1, limit = 1000) {
    const offset = (page - 1) * limit;
    const { rows, count } = await this.floorModel.findAndCountAll({
      where: { company_code: siteId },
      order: [['order_index', 'ASC']],
      limit,
      offset,
    });
    return {
      maxPage: Math.ceil(count / limit),
      offset,
      data: rows,
    };
  }

  async create(siteId: string, body: Partial<Floor>) {
    return this.floorModel.create({ ...body, company_code: siteId });
  }

  async update(id: string, body: Partial<Floor>) {
    await this.floorModel.update(body, { where: { id } });
    return this.floorModel.findByPk(id);
  }

  async remove(id: string) {
    return this.floorModel.destroy({ where: { id } });
  }
}
