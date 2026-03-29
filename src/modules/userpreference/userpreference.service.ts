import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { UserSetting } from 'src/database/models/user-setting.model';
import { UserCompanySetting } from 'src/database/models/user-company-setting.model';

@Injectable()
export class UserPreferenceService {
  constructor(
    @InjectModel(UserSetting) private userSettingModel: typeof UserSetting,
    @InjectModel(UserCompanySetting) private userCompanySettingModel: typeof UserCompanySetting,
  ) {}

  async getHomeCard(userId: string) {
    const setting = await this.userSettingModel.findOne({
      where: { user_id: userId, scope: 'home', type: 'home_card' },
    });
    if (!setting) return null;
    try { return JSON.parse(setting.data); } catch { return null; }
  }

  async upsertHomeCard(userId: string, body: any) {
    return this.upsertSetting(userId, 'home', 'home_card', body);
  }

  async getSettings(userId: string, scope?: string, type?: string) {
    const where: any = { user_id: userId };
    if (scope) where.scope = scope;
    if (type) where.type = type;
    const settings = await this.userSettingModel.findAll({ where });
    return settings.map((s) => ({
      ...s.get({ plain: true }),
      data: (() => { try { return JSON.parse(s.data); } catch { return s.data; } })(),
    }));
  }

  async upsertSetting(userId: string, scope: string, type: string, data: any) {
    const dataStr = JSON.stringify(data);
    const existing = await this.userSettingModel.findOne({
      where: { user_id: userId, scope, type },
    });
    if (existing) {
      await existing.update({ data: dataStr });
      return existing;
    }
    return this.userSettingModel.create({ user_id: userId, scope, type, data: dataStr });
  }

  async getCompanySettings(userId: string, companyCode: string, scope?: string, type?: string) {
    return this.userCompanySettingModel.findAll({
      where: {
        user_id: userId,
        company_code: companyCode,
        scope: scope ? scope : { [Op.ne]: null },
        type: type ? type : { [Op.ne]: null },
      },
    });
  }

  async upsertCompanySetting(userId: string, companyCode: string, scope: string, type: string, data: any) {
    if (!userId || !companyCode) return;
    const dataStr = JSON.stringify(data);
    const existing = await this.userCompanySettingModel.findOne({
      where: { user_id: userId, company_code: companyCode, scope, type },
    });
    if (existing) {
      await this.userCompanySettingModel.update(
        { data: dataStr },
        { where: { user_id: userId, company_code: companyCode, scope, type } },
      );
      return true;
    }
    return this.userCompanySettingModel.create({ user_id: userId, company_code: companyCode, scope, type, data: dataStr });
  }
}
