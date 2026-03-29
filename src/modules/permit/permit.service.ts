import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { fn, col, Op } from 'sequelize';
import { Permit } from 'src/database/models/permit.model';
import { PermitTemplate } from 'src/database/models/permit-template.model';
import { PermitSignature } from 'src/database/models/permit-signature.model';

@Injectable()
export class PermitService {
  constructor(
    @InjectModel(Permit) private permitModel: typeof Permit,
    @InjectModel(PermitTemplate) private templateModel: typeof PermitTemplate,
    @InjectModel(PermitSignature) private signatureModel: typeof PermitSignature,
  ) {}

  // ----- TEMPLATE -----
  findAllTemplates(companyCode: string, category?: string) {
    const where: any = { company_code: companyCode };
    if (category) where.category_id = category;
    return this.templateModel.findAll({ where, order: [['created_at', 'DESC']] });
  }

  getTemplateCategories(companyCode: string) {
    return this.templateModel.findAll({
      where: { company_code: companyCode },
      attributes: [[fn('DISTINCT', col('category_id')), 'category_id']],
    });
  }

  async findTemplateById(id: string, companyCode: string) {
    const t = await this.templateModel.findOne({ where: { id, company_code: companyCode } });
    if (!t) throw new NotFoundException(`Template ${id} not found`);
    return t;
  }

  createTemplate(companyCode: string, body: any) {
    return this.templateModel.create({ ...body, company_code: companyCode });
  }

  async updateTemplate(id: string, companyCode: string, body: any) {
    await this.templateModel.update(body, { where: { id, company_code: companyCode } });
    return this.findTemplateById(id, companyCode);
  }

  async deleteTemplate(id: string, companyCode: string) {
    const count = await this.templateModel.destroy({ where: { id, company_code: companyCode } });
    if (!count) throw new NotFoundException(`Template ${id} not found`);
  }

  // ----- SIGNATURE -----
  findSignatures(userId: string) {
    return this.signatureModel.findAll({ where: { user_id: userId } });
  }

  createSignature(userId: string, body: { name: string; image_url: string }) {
    return this.signatureModel.create({ ...body, user_id: userId });
  }

  async deleteSignature(id: string, userId: string) {
    const count = await this.signatureModel.destroy({ where: { id, user_id: userId } });
    if (!count) throw new NotFoundException(`Signature ${id} not found`);
  }

  // ----- PERMIT -----
  async findAll(companyCode: string, query: any = {}) {
    const {
      status,
      category_id,
      text_search,
      page = 1,
      limit = 20,
      sort_by = 'created_at',
      sort_order = 'DESC',
      from,
      to,
      is_draft,
      all,
    } = query;

    const where: any = { company_code: companyCode };

    // status can be single string or array (multi &status= params)
    if (status) {
      const statuses = Array.isArray(status) ? status : status.split(',');
      where.status = statuses.length === 1 ? statuses[0] : { [Op.in]: statuses };
    }

    if (category_id) where.category_id = category_id;
    if (text_search) where.name = { [Op.like]: `%${text_search}%` };
    if (is_draft !== undefined) where.is_draft = is_draft === 'true' || is_draft === true;

    if (from || to) {
      where.created_at = {};
      if (from) where.created_at[Op.gte] = new Date(from);
      if (to) where.created_at[Op.lte] = new Date(to);
    }

    // sort[field]=direction format from FE
    let orderField = sort_by;
    let orderDir = sort_order;
    if (query.sort && typeof query.sort === 'object') {
      const [field] = Object.keys(query.sort);
      orderField = field || sort_by;
      orderDir = query.sort[field] || sort_order;
    }

    const resolvedLimit = all === 'true' ? 10000 : Number(limit);
    const offset = (Number(page) - 1) * resolvedLimit;

    const { rows, count } = await this.permitModel.findAndCountAll({
      where,
      order: [[orderField, orderDir.toUpperCase()]],
      limit: resolvedLimit,
      offset,
    });

    return {
      data: rows,
      total: count,
      count,        // keep for FE backwards compat
      page: Number(page),
      limit: resolvedLimit,
      total_pages: Math.ceil(count / resolvedLimit),
    };
  }

  async findById(id: string, companyCode: string) {
    const p = await this.permitModel.findOne({ where: { id, company_code: companyCode } });
    if (!p) throw new NotFoundException(`Permit ${id} not found`);
    return p;
  }

  create(companyCode: string, userId: string, body: any) {
    return this.permitModel.create({ ...body, company_code: companyCode, created_by: userId, status: 'draft' });
  }

  async update(id: string, companyCode: string, body: any) {
    await this.permitModel.update(body, { where: { id, company_code: companyCode } });
    return this.findById(id, companyCode);
  }

  async updateStatus(id: string, companyCode: string, status: string) {
    await this.permitModel.update({ status: status as any }, { where: { id, company_code: companyCode } });
    return this.findById(id, companyCode);
  }

  async delete(id: string, companyCode: string) {
    const count = await this.permitModel.destroy({ where: { id, company_code: companyCode } });
    if (!count) throw new NotFoundException(`Permit ${id} not found`);
  }

  getStatusStats(companyCode: string) {
    return this.permitModel.findAll({
      where: { company_code: companyCode },
      attributes: ['status', [fn('COUNT', col('id')), 'count']],
      group: ['status'],
    });
  }

  async hasUnapprovedPermits(companyCode: string) {
    const count = await this.permitModel.count({
      where: { company_code: companyCode, status: { [Op.notIn]: ['approved', 'revoked', 'expired'] } },
    });
    return { has_unapproved: count > 0, count };
  }
}
