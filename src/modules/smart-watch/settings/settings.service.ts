import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { SmartMonitoringDeviceSettings } from '../../../database/models/smart-monitoring-device-settings.model';
import { ISmartWatchAlertChannel } from './interfaces/settings.interface';
import { CreateSettingsDto } from './dto/create-settings.dto';
import { UpdateSettingsDto } from './dto/update-settings.dto';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class SettingsService {
  constructor(
    @InjectModel(SmartMonitoringDeviceSettings)
    private readonly settingsModel: typeof SmartMonitoringDeviceSettings,
  ) {}

  /**
   * Get settings by company code
   */
  async getSettings(companyCode: string): Promise<ISmartWatchAlertChannel> {
    const settings = await this.settingsModel.findOne({
      where: { siteId: companyCode },
    });

    if (!settings) {
      throw new NotFoundException(`Settings for company ${companyCode} not found`);
    }

    return this.transformToISmartWatchAlertChannel(settings);
  }

  /**
   * Create settings
   */
  async createSettings(dto: CreateSettingsDto): Promise<ISmartWatchAlertChannel> {
    // Check if settings already exist for this company
    const existing = await this.settingsModel.findOne({
      where: { siteId: dto.company_code },
    });

    if (existing) {
      throw new BadRequestException(`Settings for company ${dto.company_code} already exist. Use PUT to update.`);
    }

    const settings = await this.settingsModel.create({
      id: uuidv4(),
      siteId: dto.company_code,
      alertEmail: dto.alert_email || false,
      alertTelegram: dto.alert_telegram || false,
      emails: dto.emails ? JSON.stringify(dto.emails) : null,
      telegramChannel: dto.telegram_channel || null,
      alertSms: false,
      alertWebhook: false,
      phoneNumbers: null,
      webhookUrl: null,
      alertThrottleMinutes: 10,
      enabledAlertTypes: null,
    });

    return this.transformToISmartWatchAlertChannel(settings);
  }

  /**
   * Update settings (or create if not exists)
   */
  async updateSettings(companyCode: string, dto: UpdateSettingsDto): Promise<ISmartWatchAlertChannel> {
    let settings = await this.settingsModel.findOne({
      where: { siteId: companyCode },
    });

    // Create if not exists (upsert behavior)
    if (!settings) {
      settings = await this.settingsModel.create({
        id: uuidv4(),
        siteId: companyCode,
        alertEmail: dto.alert_email || false,
        alertTelegram: dto.alert_telegram || false,
        emails: dto.emails ? JSON.stringify(dto.emails) : null,
        telegramChannel: dto.telegram_channel || null,
        alertSms: false,
        alertWebhook: false,
        phoneNumbers: null,
        webhookUrl: null,
        alertThrottleMinutes: 10,
        enabledAlertTypes: null,
      });
    } else {
      // Update existing
      if (dto.alert_email !== undefined) settings.alertEmail = dto.alert_email;
      if (dto.alert_telegram !== undefined) settings.alertTelegram = dto.alert_telegram;
      if (dto.emails !== undefined) settings.emails = dto.emails ? JSON.stringify(dto.emails) : null;
      if (dto.telegram_channel !== undefined) settings.telegramChannel = dto.telegram_channel;

      await settings.save();
    }

    return this.transformToISmartWatchAlertChannel(settings);
  }

  /**
   * Transform CMP model to ECMP UI format
   */
  private transformToISmartWatchAlertChannel(settings: SmartMonitoringDeviceSettings): ISmartWatchAlertChannel {
    let emails: string[] = [];
    if (settings.emails) {
      try {
        emails = JSON.parse(settings.emails);
      } catch (e) {
        emails = [];
      }
    }

    return {
      id: settings.id,
      company_code: settings.siteId,
      alert_email: settings.alertEmail,
      alert_telegram: settings.alertTelegram,
      emails,
      telegram_channel: settings.telegramChannel || '',
      created_at: settings.createdAt.toISOString(),
      updated_at: settings.updatedAt.toISOString(),
    };
  }
}
