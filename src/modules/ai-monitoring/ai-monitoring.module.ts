import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { AiMonitoringDevicesController } from './controllers/ai-monitoring-devices.controller';
import { AiMonitoringAlertsController } from './controllers/ai-monitoring-alerts.controller';
import { AiMonitoringDevicesService } from './services/ai-monitoring-devices.service';
import { AiMonitoringAlertsService } from './services/ai-monitoring-alerts.service';
import { AiMonitoringDevice } from 'src/database/models/ai-monitoring-device.model';
import { AiMonitoringDeviceAlert } from 'src/database/models/ai-monitoring-alert.model';
import { AuthModule } from '../../auth/auth.module';
import { OrganizationsModule } from '../organizations/organizations.module';

/**
 * Module for AI Monitoring device data and alerts
 */
@Module({
  imports: [
    SequelizeModule.forFeature([AiMonitoringDevice, AiMonitoringDeviceAlert]),
    AuthModule,
    OrganizationsModule,
  ],
  controllers: [AiMonitoringDevicesController, AiMonitoringAlertsController],
  providers: [AiMonitoringDevicesService, AiMonitoringAlertsService],
  exports: [AiMonitoringDevicesService, AiMonitoringAlertsService],
})
export class AiMonitoringModule {}
