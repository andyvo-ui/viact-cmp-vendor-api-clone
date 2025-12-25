import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { AiMonitoringDevicesController } from './controllers/ai-monitoring-devices.controller';
import { AiMonitoringAlertsController } from './controllers/ai-monitoring-alerts.controller';
import { AiMonitoringMeasurementsController } from './controllers/ai-monitoring-measurements.controller';
import { AiMonitoringDevicesService } from './services/ai-monitoring-devices.service';
import { AiMonitoringAlertsService } from './services/ai-monitoring-alerts.service';
import { AiMonitoringMeasurementsService } from './services/ai-monitoring-measurements.service';
import { AiMonitoringDevice } from 'src/database/models/ai-monitoring-device.model';
import { AiMonitoringDeviceAlert } from 'src/database/models/ai-monitoring-alert.model';
import { AiMonitoringMeasurement } from 'src/database/models/ai-monitoring-measurement.model';
import { AuthModule } from '../../auth/auth.module';
import { OrganizationsModule } from '../organizations/organizations.module';
import { SitesModule } from '../sites/sites.module';

/**
 * Module for AI Monitoring device data, alerts, and measurements
 */
@Module({
  imports: [
    SequelizeModule.forFeature([AiMonitoringDevice, AiMonitoringDeviceAlert, AiMonitoringMeasurement]),
    AuthModule,
    OrganizationsModule,
    SitesModule,
  ],
  controllers: [AiMonitoringDevicesController, AiMonitoringAlertsController, AiMonitoringMeasurementsController],
  providers: [AiMonitoringDevicesService, AiMonitoringAlertsService, AiMonitoringMeasurementsService],
  exports: [AiMonitoringDevicesService, AiMonitoringAlertsService, AiMonitoringMeasurementsService],
})
export class AiMonitoringModule {}
