import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { ForgeModel } from 'src/database/models/forge-model.model';

@Injectable()
export class ForgeModelService {
  constructor(
    @InjectModel(ForgeModel) private forgeModelModel: typeof ForgeModel,
  ) {}

  findAll(companyCode: string, deviceId?: string) {
    const where: any = { company_code: companyCode };
    if (deviceId) where.device_id = deviceId;
    return this.forgeModelModel.findAll({ where, order: [['created_at', 'DESC']] });
  }

  async findOne(id: string, companyCode: string) {
    const model = await this.forgeModelModel.findOne({ where: { id, company_code: companyCode } });
    if (!model) throw new NotFoundException(`Forge model ${id} not found`);
    return model;
  }

  getUploadStatus(companyCode: string) {
    return this.forgeModelModel.findAll({
      where: { company_code: companyCode, status: { [Op.in]: ['pending', 'processing'] } },
    });
  }

  create(companyCode: string, body: any) {
    return this.forgeModelModel.create({ ...body, company_code: companyCode, status: 'pending' });
  }

  async update(id: string, companyCode: string, body: any) {
    await this.forgeModelModel.update(body, { where: { id, company_code: companyCode } });
    return this.findOne(id, companyCode);
  }

  async remove(id: string, companyCode: string) {
    const count = await this.forgeModelModel.destroy({ where: { id, company_code: companyCode } });
    if (!count) throw new NotFoundException(`Forge model ${id} not found`);
  }

  async handleUpload(id: string, companyCode: string, file: any) {
    const fileUrl = `/uploads/forge/${id}/${file.originalname}`;
    await this.forgeModelModel.update(
      { file_url: fileUrl, status: 'processing' },
      { where: { id, company_code: companyCode } },
    );
    return { id, file_url: fileUrl, status: 'processing' };
  }
}
