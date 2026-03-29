import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Monitor } from '../../database/models/monitor.model';
import { Op } from 'sequelize';
import { QueryMonitorsDto } from './dto/query-monitors.dto';

@Injectable()
export class MonitorsService {
  constructor(
    @InjectModel(Monitor)
    private readonly monitorModel: typeof Monitor,
  ) {}

  async findAll(company_code: string, query: QueryMonitorsDto) {
    const { orderBy = 'name', attributes, engines, text_search } = query;
    const findOptions: any = {
      where: { company_code },
      order: [[orderBy, 'ASC']],
    };

    if (attributes) {
      findOptions.attributes = attributes.split(',');
    }

    if (text_search) {
      findOptions.where.name = { [Op.like]: `%${text_search}%` };
    }

    let results = await this.monitorModel.findAll(findOptions);

    if (engines) {
      const targetEngines = engines.split(',');
      results = results.filter((monitor) => {
        const monitorEngines = monitor.engines || [];
        return targetEngines.some((e: string) => monitorEngines.includes(e));
      });
    }

    return results;
  }

  async findOne(id: string, company_code: string, query: QueryMonitorsDto) {
    const { attributes } = query;
    const findOptions: any = {
      where: { id, company_code },
    };

    if (attributes) {
      findOptions.attributes = attributes.split(',');
    }

    const monitor = await this.monitorModel.findOne(findOptions);
    if (!monitor) {
      throw new NotFoundException(`Monitor ${id} not found`);
    }

    return monitor;
  }

  async findById(id: string): Promise<Monitor> {
    const monitor = await this.monitorModel.findOne({ where: { id }, attributes: ['id', 'name', 'zone'] });
    if (!monitor) throw new NotFoundException(`Monitor ${id} not found`);
    return monitor;
  }

  async create(company_code: string, body: any): Promise<Monitor> {
    return this.monitorModel.create({ ...body, company_code });
  }

  async update(id: string, company_code: string, body: any): Promise<Monitor> {
    await this.monitorModel.update(body, { where: { id, company_code } });
    const updated = await this.monitorModel.findOne({ where: { id, company_code } });
    if (!updated) throw new NotFoundException(`Monitor ${id} not found`);
    return updated;
  }

  async remove(id: string, company_code: string): Promise<void> {
    const count = await this.monitorModel.destroy({ where: { id, company_code } });
    if (!count) throw new NotFoundException(`Monitor ${id} not found`);
  }
}
