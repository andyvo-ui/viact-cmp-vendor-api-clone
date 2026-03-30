import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { SettingsController } from './settings.controller';
import { SettingsService } from './settings.service';
import { SmartMonitoringDeviceSettings } from '../../../database/models/smart-monitoring-device-settings.model';

@Module({
  imports: [
    SequelizeModule.forFeature([SmartMonitoringDeviceSettings]),
  ],
  controllers: [SettingsController],
  providers: [SettingsService],
  exports: [SettingsService],
})
export class SettingsModule {}
