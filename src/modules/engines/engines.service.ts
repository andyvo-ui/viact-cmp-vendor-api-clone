import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { Engine } from 'src/database/models/engine.model';
import { Company } from 'src/database/models/company.model';

@Injectable()
export class EnginesService {
  constructor(
    @InjectModel(Engine) private readonly engineModel: typeof Engine,
    @InjectModel(Company) private readonly companyModel: typeof Company,
  ) {}

  async getAll(opts: {
    siteId?: string;
    isSuperAdmin?: boolean;
    q?: string;
    show_on_home?: boolean;
  }): Promise<any[]> {
    const { siteId, isSuperAdmin, q, show_on_home } = opts;

    const query: any = {
      where: {},
      attributes: { exclude: ['related_engine'] },
      order: [['name', 'ASC']],
    };

    // Tenancy: for non-super-admins, filter engines by company's allowed engine list
    if (!isSuperAdmin && siteId) {
      const company = await this.companyModel.findOne({
        where: { siteId },
        attributes: ['engines'],
      });
      const engines = (company as any)?.engines;
      if (engines && Array.isArray(engines)) {
        query.where.id = engines;
      }
    } else if (q) {
      // Super admin can search
      query.where = {
        [Op.or]: [
          { name: { [Op.like]: `%${q}%` } },
          { id: { [Op.like]: `%${q}%` } },
        ],
      };
    }

    if (show_on_home !== undefined) {
      query.where.show_on_home = show_on_home;
    }

    const engines = await this.engineModel.findAll(query);

    // Optionally apply per-company color overrides
    let enginesColors: Record<string, string> = {};
    if (siteId) {
      const company = await this.companyModel.findOne({
        where: { siteId },
        attributes: ['engines_colors'],
      });
      enginesColors = (company as any)?.engines_colors || {};
    }

    return engines.map((engine) => ({
      ...engine.toJSON(),
      color: enginesColors[engine.id] || engine.color,
    }));
  }

  async getOne(id: string): Promise<Engine | null> {
    return this.engineModel.findOne({ where: { id } });
  }

  async create(body: Partial<Engine>): Promise<Engine> {
    return this.engineModel.create(body as any);
  }

  async update(id: string, body: Partial<Engine>): Promise<[number]> {
    return this.engineModel.update(body, { where: { id } });
  }

  async delete(id: string): Promise<number> {
    return this.engineModel.destroy({ where: { id } });
  }
}
