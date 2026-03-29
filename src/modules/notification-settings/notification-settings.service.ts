import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { v4 as uuidv4 } from 'uuid';
import { NotificationSetting } from 'src/database/models/notification-setting.model';
import { UserNotificationSetting } from 'src/database/models/user-notification-setting.model';
import { NotificationFeatureEnum } from './enums/notification-feature.enum';

const FeaturesDefaultInstantAlert: NotificationFeatureEnum[] = [
  NotificationFeatureEnum.CAMERA,
  NotificationFeatureEnum.SMART_WATCH,
  NotificationFeatureEnum.SMART_LOCK,
  NotificationFeatureEnum.GAS_SENSOR,
  NotificationFeatureEnum.PERMIT,
  NotificationFeatureEnum.DIGITAL_TRACKING,
  NotificationFeatureEnum.FLEET,
  NotificationFeatureEnum.TOWER_CRANE,
  NotificationFeatureEnum.DZASS_LITE,
  NotificationFeatureEnum.ALERT_TREND,
  NotificationFeatureEnum.TILT_SENSOR,
  NotificationFeatureEnum.VIBRATION_SENSOR,
  NotificationFeatureEnum.WATER_LEVEL,
  NotificationFeatureEnum.NOISE_SENSOR,
  NotificationFeatureEnum.DUST_SENSOR,
  NotificationFeatureEnum.SMART_GATE,
  NotificationFeatureEnum.SMOKE_SENSOR,
];

const AllFeatures: NotificationFeatureEnum[] = Object.values(NotificationFeatureEnum);

@Injectable()
export class NotificationSettingsService {
  constructor(
    @InjectModel(NotificationSetting)
    private readonly notificationSettingModel: typeof NotificationSetting,
    @InjectModel(UserNotificationSetting)
    private readonly userNotificationSettingModel: typeof UserNotificationSetting,
  ) {}

  async findAllOrBulkCreate(siteId: string): Promise<object[]> {
    const existing = await this.notificationSettingModel.findAll({
      where: { company_code: siteId },
      raw: true,
    });

    const existingMap = new Map<string, object>();
    for (const record of existing) {
      existingMap.set((record as any).feature, record);
    }

    const result: object[] = [];
    for (const feature of AllFeatures) {
      if (existingMap.has(feature)) {
        result.push(existingMap.get(feature));
      } else {
        const defaultInstantAlert = FeaturesDefaultInstantAlert.includes(feature);
        result.push({
          id: null,
          company_code: siteId,
          feature,
          instant_alert: defaultInstantAlert,
          telegram_alert: false,
          telegram_group_id: null,
          created_at: null,
          updated_at: null,
        });
      }
    }

    return result;
  }

  async createOrUpdate(payload: {
    company_code: string;
    feature: string;
    instant_alert?: boolean;
    telegram_alert?: boolean;
    telegram_group_id?: string | null;
  }): Promise<NotificationSetting> {
    const { company_code, feature, ...updates } = payload;
    const existing = await this.notificationSettingModel.findOne({
      where: { company_code, feature },
    });

    if (existing) {
      await existing.update(updates);
      return existing;
    }

    return this.notificationSettingModel.create({
      company_code,
      feature,
      instant_alert: updates.instant_alert ?? false,
      telegram_alert: updates.telegram_alert ?? false,
      telegram_group_id: updates.telegram_group_id ?? null,
    } as any);
  }

  async findByCompany(siteId: string, feature: string): Promise<object> {
    const record = await this.notificationSettingModel.findOne({
      where: { company_code: siteId, feature },
      raw: true,
    });

    if (record) {
      return record;
    }

    const defaultInstantAlert = FeaturesDefaultInstantAlert.includes(
      feature as NotificationFeatureEnum,
    );
    return {
      id: null,
      company_code: siteId,
      feature,
      instant_alert: defaultInstantAlert,
      telegram_alert: false,
      telegram_group_id: null,
      created_at: null,
      updated_at: null,
    };
  }

  async findUserSettings(siteId: string, feature: string): Promise<UserNotificationSetting[]> {
    return this.userNotificationSettingModel.findAll({
      where: { company_code: siteId, feature },
    });
  }

  async createOrUpdateUserSetting(payload: {
    company_code: string;
    feature: string;
    user_id: string;
    sms?: boolean;
    email?: boolean;
    push?: boolean;
    whatsapp?: boolean;
  }): Promise<UserNotificationSetting> {
    const { company_code, feature, user_id, ...updates } = payload;
    const existing = await this.userNotificationSettingModel.findOne({
      where: { company_code, feature, user_id },
    });

    if (existing) {
      await existing.update(updates);
      return existing;
    }

    return this.userNotificationSettingModel.create({
      id: uuidv4(),
      company_code,
      feature,
      user_id,
      sms: updates.sms ?? false,
      email: updates.email ?? false,
      push: updates.push ?? false,
      whatsapp: updates.whatsapp ?? false,
    } as any);
  }

  async createOrUpdateManyUserSettings(
    siteId: string,
    feature: string,
    items: Array<{
      user_id: string;
      sms?: boolean;
      email?: boolean;
      push?: boolean;
      whatsapp?: boolean;
    }>,
  ): Promise<UserNotificationSetting[]> {
    const results: UserNotificationSetting[] = [];
    for (const item of items) {
      const record = await this.createOrUpdateUserSetting({
        company_code: siteId,
        feature,
        ...item,
      });
      results.push(record);
    }
    return results;
  }
}
