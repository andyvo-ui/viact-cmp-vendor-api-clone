import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { CompaniesMonitorsEngines } from 'src/database/models/companies-monitors-engines.model';

@Injectable()
export class CmeService {
  constructor(
    @InjectModel(CompaniesMonitorsEngines)
    private readonly cmeModel: typeof CompaniesMonitorsEngines,
  ) {}

  findByCompanyCode(company_code: string) {
    return this.cmeModel.findOne({ where: { company_code } });
  }

  findById(id: string) {
    return this.cmeModel.findByPk(id);
  }

  create(data: any) {
    return this.cmeModel.create(data);
  }

  async update(id: string, data: any) {
    const [count] = await this.cmeModel.update(data, { where: { id } });
    if (!count) throw new InternalServerErrorException('Update CME failed');
    return this.cmeModel.findByPk(id);
  }
}
