import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op, WhereOptions } from 'sequelize';
import { ObjectMapping } from 'src/database/models/object-mapping.model';

@Injectable()
export class ObjectsMappingService {
  constructor(
    @InjectModel(ObjectMapping) private objectMappingModel: typeof ObjectMapping,
  ) {}

  async findAll(siteId: string, params: Record<string, any> = {}) {
    const where: WhereOptions = { company_code: siteId };

    if (params.parent_id !== undefined) {
      where['parent_id'] = params.parent_id || null;
    }

    // Filter by object_type if provided
    if (params.object_type) {
      where['object_type'] = params.object_type;
    }

    // Filter by specific object_ids
    const objectIds = params['filters[smart_watch_ids]'];
    if (objectIds) {
      const ids = Array.isArray(objectIds) ? objectIds : [objectIds];
      where['object_id'] = { [Op.in]: ids };
    }

    return this.objectMappingModel.findAll({ where });
  }

  async create(siteId: string, body: Partial<ObjectMapping>) {
    return this.objectMappingModel.create({ ...body, company_code: siteId });
  }

  async update(id: string, body: Partial<ObjectMapping>) {
    await this.objectMappingModel.update(body, { where: { id } });
    return this.objectMappingModel.findByPk(id);
  }

  async remove(id: string) {
    return this.objectMappingModel.destroy({ where: { id } });
  }

  async upsert(items: any[]): Promise<any[]> {
    return this.objectMappingModel.bulkCreate(items, {
      updateOnDuplicate: ['object_id', 'object_type', 'parent_id', 'company_code', 'longitude', 'latitude', 'updated_at'],
    });
  }
}
