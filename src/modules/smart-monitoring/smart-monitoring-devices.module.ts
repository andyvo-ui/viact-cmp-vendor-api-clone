import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';

import { SmartMonitoringDevicesController } from './controllers/smart-monitoring-devices.controller';
import { SmartMonitoringMeasurementsController } from './controllers/smart-monitoring-measurements.controller';
import { SmartMonitoringAlertsController } from './controllers/smart-monitoring-alerts.controller';
import { SmartMonitoringPullWorker } from './controllers/smart-monitoring.pull.worker';
import { SmartMonitoringDevicesService } from './services/smart-monitoring-devices.service';
import { SmartMonitoringMeasurementsService } from './services/smart-monitoring-measurements.service';
import { SmartMonitoringAlertsService } from './services/smart-monitoring-alerts.service';
import { SmartMonitoringDevice } from 'src/database/models/smart-monitoring-device.model';
import { SmartMonitoringDeviceMeasurement } from 'src/database/models/smart-monitoring-device-measurement.model';
import { SmartMonitoringDeviceAlert } from 'src/database/models/smart-monitoring-device-alert.model';
import { AuthModule } from 'src/auth/auth.module';
import { OrganizationsModule } from '../organizations/organizations.module';
import { SitesModule } from '../sites/sites.module';
import { MessagingModule } from 'src/common/messaging/messaging.module';
import { SpVendorModule } from 'src/sp-vendor/sp-vendor.module';

/**
 * Module for managing Smart Monitoring Device data
 * CIC 14.1HW-SW-001 Push devices data
 * CIC 14.2HW-SW-002 Push measurements data
 */
@Module({
  imports: [
    SequelizeModule.forFeature([
      SmartMonitoringDevice,
      SmartMonitoringDeviceMeasurement,
      SmartMonitoringDeviceAlert,
    ]),
    AuthModule,
    OrganizationsModule,
    SitesModule,
    MessagingModule,
    SpVendorModule,
  ],
  controllers: [
    SmartMonitoringDevicesController,
    SmartMonitoringMeasurementsController,
    SmartMonitoringAlertsController,
    SmartMonitoringPullWorker,
  ],
  providers: [
    SmartMonitoringDevicesService,
    SmartMonitoringMeasurementsService,
    SmartMonitoringAlertsService,
  ],
  exports: [
    SmartMonitoringDevicesService,
    SmartMonitoringMeasurementsService,
    SmartMonitoringAlertsService,
  ],
})
export class SmartMonitoringDevicesModule {}
