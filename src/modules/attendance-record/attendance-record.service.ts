import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { AttendanceRecord } from 'src/database/models/attendance-record.model';

@Injectable()
export class AttendanceRecordService {
  constructor(
    @InjectModel(AttendanceRecord) private model: typeof AttendanceRecord,
  ) {}

  findAll(companyCode: string, query: any = {}) {
    const { start, end } = query;
    const where: any = { company_code: companyCode };
    if (start && end) {
      where.date = { [Op.between]: [new Date(start), new Date(end)] };
    } else if (start) {
      where.date = { [Op.gte]: new Date(start) };
    } else if (end) {
      where.date = { [Op.lte]: new Date(end) };
    }
    return this.model.findAll({ where, order: [['date', 'DESC']] });
  }

  create(companyCode: string, body: any) {
    return this.model.create({ ...body, company_code: companyCode });
  }

  async update(id: string, companyCode: string, body: any) {
    const record = await this.model.findOne({ where: { id, company_code: companyCode } });
    if (!record) throw new NotFoundException(`Record ${id} not found`);
    await record.update(body);
    return record;
  }

  async remove(id: string, companyCode: string) {
    const count = await this.model.destroy({ where: { id, company_code: companyCode } });
    if (!count) throw new NotFoundException(`Record ${id} not found`);
    return { deleted: true };
  }
}
