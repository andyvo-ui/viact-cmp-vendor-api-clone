import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { MobilePlantDevicesController } from './controllers/mobile-plant-devices.controller';
import { MobilePlantAlertsController } from './controllers/mobile-plant-alerts.controller';
import { MobilePlantMeasurementsController } from './controllers/mobile-plant-measurements.controller';
import { MobilePlantDevicesCmpController } from './controllers/mobile-plant-devices.cmp.controller';
import { MobilePlantAlertsCmpController } from './controllers/mobile-plant-alerts.cmp.controller';
import { MobilePlantPullWorker } from './controllers/mobile-plant.pull.worker';
import { MobilePlantDevicesService } from './services/mobile-plant-devices.service';
import { MobilePlantAlertsService } from './services/mobile-plant-alerts.service';
import { MobilePlantMeasurementsService } from './services/mobile-plant-measurements.service';
import { MobilePlantDevice } from 'src/database/models/mobile-plant-device.model';
import { MobilePlantDeviceAlert } from 'src/database/models/mobile-plant-alert.model';
import { MobilePlantMeasurement } from 'src/database/models/mobile-plant-measurement.model';
import { DeviceLatestMeasurement } from 'src/database/models/device-latest-measurement.model';
import { AuthModule } from 'src/auth/auth.module';
import { OrganizationsModule } from '../organizations/organizations.module';
import { SitesModule } from '../sites/sites.module';
import { MessagingModule } from 'src/common/messaging/messaging.module';
import { SpVendorModule } from 'src/sp-vendor/sp-vendor.module';
import { MobilePlantInsertWorker } from './controllers/mobile-plant.insert.worker';

/**
 * Module for Mobile Plant device data, alerts, and measurements
 */
@Module({
  imports: [
    SequelizeModule.forFeature([
      MobilePlantDevice,
      MobilePlantDeviceAlert,
      MobilePlantMeasurement,
      DeviceLatestMeasurement,
    ]),
    AuthModule,
    OrganizationsModule,
    SitesModule,
    MessagingModule,
    SpVendorModule,
  ],
  controllers: [
    MobilePlantDevicesController,
    MobilePlantAlertsController,
    MobilePlantMeasurementsController,
    MobilePlantDevicesCmpController,
    MobilePlantAlertsCmpController,
    MobilePlantPullWorker,
    MobilePlantInsertWorker,
  ],
  providers: [MobilePlantDevicesService, MobilePlantAlertsService, MobilePlantMeasurementsService],
  exports: [MobilePlantDevicesService, MobilePlantAlertsService, MobilePlantMeasurementsService],
})
export class MobilePlantModule {}
