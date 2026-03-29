import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Layout } from 'src/database/models/layout.model';
import { Company } from 'src/database/models/company.model';
import { CompanySetting } from 'src/database/models/company-setting.model';

const DEFAULT_PRODUCTIVITY_LAYOUT = [{"w":12,"h":2,"x":0,"y":0,"i":"067cf96c-aa47-43b5-8b05-adf0d37298bc","minW":6,"minH":2,"moved":false,"static":false,"isDraggable":true,"isResizable":true,"idComponent":"machine-cycle-stats"},{"w":12,"h":4,"x":0,"y":10,"i":"f60d66e9-28ef-4c88-a740-0ffd32d26c8f","minW":3,"minH":3,"moved":false,"static":false,"isDraggable":true,"isResizable":true,"idComponent":"machine-cycle-compare-chart"},{"w":12,"h":4,"x":0,"y":6,"i":"d55675c6-608b-4125-844e-e3bf76f2bc27","minW":3,"minH":3,"moved":false,"static":false,"isDraggable":true,"isResizable":true,"idComponent":"machine-avg-cycle-duration-chart"},{"w":12,"h":4,"x":0,"y":2,"i":"1d65669f-490b-453f-8582-c852957d5535","minW":3,"minH":3,"moved":false,"static":false,"isDraggable":true,"isResizable":true,"idComponent":"machine-cycle-chart"},{"w":12,"h":4,"x":0,"y":14,"i":"58bf3199-88a1-46fd-8051-791bac280ceb","minW":6,"minH":4,"moved":false,"static":false,"isDraggable":true,"isResizable":true,"idComponent":"cycle-by-machine"}];

const IS_ENABLED_PRODUCTIVITY = 'IS_ENABLED_PRODUCTIVITY';

@Injectable()
export class LayoutsService {
  private readonly logger = new Logger(LayoutsService.name);

  constructor(
    @InjectModel(Layout) private readonly layoutModel: typeof Layout,
    @InjectModel(Company) private readonly companyModel: typeof Company,
    @InjectModel(CompanySetting) private readonly companySettingModel: typeof CompanySetting,
  ) {}

  async isExistedLayoutReport(username: string, company_code: string) {
    const count = await this.layoutModel.count({
      where: { username, company_code, is_layout_report: true },
    });
    return count > 0;
  }

  async findAllLayouts(username: string, company_code: string) {
    if (!username || !company_code) throw new Error(`Can't find the layout`);
    return this.layoutModel.findAll({ where: { username, company_code } });
  }

  getById(id: string) {
    return this.layoutModel.findByPk(id);
  }

  async findOneLayout(filters: { id?: string }) {
    const where: any = {};
    if (filters.id) where.id = filters.id;
    return this.layoutModel.findOne({ where });
  }

  async createLayout(data: {
    configs: string;
    name: string;
    resources: string;
    username: string;
    company_code: string;
    background_pdf_file?: any;
    is_layout_report?: boolean;
    is_productivity_layout?: boolean;
  }) {
    return this.layoutModel.create(data as any);
  }

  async updateOne(
    id: string,
    data: {
      configs?: string;
      name?: string;
      resources?: string;
      background_pdf_file?: any;
      report_name?: string;
    },
  ) {
    const updateData: any = {};
    if (data.configs) updateData.configs = data.configs;
    if (data.name) updateData.name = data.name;
    if (data.resources) updateData.resources = data.resources;
    if (data.background_pdf_file) updateData.background_pdf_file = data.background_pdf_file;
    if (data.background_pdf_file === null) updateData.background_pdf_file = null;
    if (data.report_name) updateData.report_name = data.report_name;

    const [count] = await this.layoutModel.update(updateData, { where: { id } });
    if (count < 1) throw new Error(`Can't update the layout`);
    return this.layoutModel.findOne({ where: { id } });
  }

  async deleteLayout(id: string) {
    const count = await this.layoutModel.destroy({ where: { id } });
    return count > 0;
  }

  async isExistProductivityLayout(username: string, company_code: string) {
    const count = await this.layoutModel.count({
      where: { username, company_code, is_productivity_layout: true },
    });
    return count > 0;
  }

  async createProductivityLayout(username: string, company_code: string) {
    try {
      if (await this.isExistProductivityLayout(username, company_code)) return;
      if (!(await this.isEnableProductivity(company_code))) return;

      await this.createLayout({
        configs: JSON.stringify(DEFAULT_PRODUCTIVITY_LAYOUT),
        name: 'Productivity',
        resources: '',
        username,
        company_code,
        background_pdf_file: '',
        is_layout_report: false,
        is_productivity_layout: true,
      });
      this.logger.log(`Create Productivity layout successfully for company ${company_code}`);
    } catch (err) {
      this.logger.error(`Create Productivity layout error ${err.message}`);
    }
  }

  async isEnableProductivity(company_code: string) {
    const company = await this.companyModel.findOne({ where: { siteId: company_code } });
    if (!company) return false;
    const setting = await this.companySettingModel.findOne({
      where: { company_id: company.id, key: IS_ENABLED_PRODUCTIVITY, value: 'true' },
    });
    return !!setting;
  }
}
