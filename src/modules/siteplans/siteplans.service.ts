import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { v4 as uuidv4 } from 'uuid';
import { Siteplan } from 'src/database/models/siteplan.model';
import { CreateSiteplanDto } from './dto/create-siteplan.dto';
import { UpdateSiteplanDto } from './dto/update-siteplan.dto';

@Injectable()
export class SiteplansService {
  constructor(
    @InjectModel(Siteplan)
    private readonly siteplanModel: typeof Siteplan,
  ) {}

  getAll(siteId: string): Promise<Siteplan[]> {
    return this.siteplanModel.findAll({ where: { siteId } });
  }

  getOne(id: string): Promise<Siteplan> {
    return this.siteplanModel.findByPk(id);
  }

  create(siteId: string, body: CreateSiteplanDto): Promise<Siteplan> {
    return this.siteplanModel.create({
      ...body,
      id: uuidv4(),
      siteId,
    } as any);
  }

  async update(id: string, body: UpdateSiteplanDto): Promise<Siteplan> {
    await this.siteplanModel.update(body, { where: { id } });
    return this.siteplanModel.findByPk(id);
  }

  delete(id: string): Promise<number> {
    return this.siteplanModel.destroy({ where: { id } });
  }
}
