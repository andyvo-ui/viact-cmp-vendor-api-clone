import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { CompaniesMonitorsEngines } from '../../database/models/companies-monitors-engines.model';
import { Monitor } from '../../database/models/monitor.model';
import { Engine } from '../../database/models/engine.model';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class CompaniesMonitorsService {
  constructor(
    @InjectModel(CompaniesMonitorsEngines)
    private readonly cmeModel: typeof CompaniesMonitorsEngines,
    @InjectModel(Monitor)
    private readonly monitorModel: typeof Monitor,
    @InjectModel(Engine)
    private readonly engineModel: typeof Engine,
  ) {}

  async getCMEInfos(companyCode: string) {
    const monitors = await this.monitorModel.findAll({ where: { company_code: companyCode } });
    const cme = await this.cmeModel.findOne({ where: { company_code: companyCode } });

    const monitorsWithEngines = await Promise.all(
      monitors.map(async (monitor) => {
        const monitorEngineIds: string[] = monitor.engines || [];
        let engineDetails: Engine[] = [];
        if (monitorEngineIds.length > 0) {
          engineDetails = await this.engineModel.findAll({ where: { id: monitorEngineIds } });
        }
        return {
          ...monitor.toJSON(),
          engines: engineDetails,
        };
      }),
    );

    return {
      company: { company_code: companyCode },
      monitors: monitorsWithEngines,
      companies_monitors_engines: cme ? cme.toJSON() : {},
    };
  }

  async createCME(data: { company_code: string; monitor_ids: string[]; engine_names: string[] }) {
    return this.cmeModel.create({
      id: uuidv4(),
      company_code: data.company_code,
      monitor_ids: data.monitor_ids,
      engine_names: data.engine_names,
    } as any);
  }

  async findOneCME(query: any) {
    return this.cmeModel.findOne({ where: query });
  }

  async updateCME(id: string, data: Partial<{ monitor_ids: string[]; engine_names: string[] }>) {
    return this.cmeModel.update(data, { where: { id } });
  }
}
