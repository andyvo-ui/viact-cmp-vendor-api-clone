import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { TowerCraneDevicesController } from './controllers/tower-crane-devices.controller';
import { TowerCraneAlertsController } from './controllers/tower-crane-alerts.controller';
import { TowerCraneMeasurementsController } from './controllers/tower-crane-measurements.controller';
import { TowerCranePullWorker } from './controllers/tower-crane.pull.worker';
import { TowerCraneDevicesService } from './services/tower-crane-devices.service';
import { TowerCraneAlertsService } from './services/tower-crane-alerts.service';
import { TowerCraneMeasurementsService } from './services/tower-crane-measurements.service';
import { TowerCraneDevice } from 'src/database/models/tower-crane-device.model';
import { TowerCraneDeviceAlert } from 'src/database/models/tower-crane-alert.model';
import { TowerCraneMeasurement } from 'src/database/models/tower-crane-measurement.model';
import { AuthModule } from 'src/auth/auth.module';
import { OrganizationsModule } from '../organizations/organizations.module';
import { SitesModule } from '../sites/sites.module';
import { MessagingModule } from 'src/common/messaging/messaging.module';
import { SpVendorModule } from 'src/sp-vendor/sp-vendor.module';

/**
 * Module for Tower Crane device data, alerts, and measurements
 */
@Module({
  imports: [
    SequelizeModule.forFeature([TowerCraneDevice, TowerCraneDeviceAlert, TowerCraneMeasurement]),
    AuthModule,
    OrganizationsModule,
    SitesModule,
    MessagingModule,
    SpVendorModule,
  ],
  controllers: [TowerCraneDevicesController, TowerCraneAlertsController, TowerCraneMeasurementsController, TowerCranePullWorker],
  providers: [TowerCraneDevicesService, TowerCraneAlertsService, TowerCraneMeasurementsService],
  exports: [TowerCraneDevicesService, TowerCraneAlertsService, TowerCraneMeasurementsService],
})
export class TowerCraneModule {}


