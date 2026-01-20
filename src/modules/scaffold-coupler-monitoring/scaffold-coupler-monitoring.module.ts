import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { ScaffoldCouplerDevice } from 'src/database/models/scaffold-coupler-device.model';
import { ScaffoldCouplerMeasurement } from 'src/database/models/scaffold-coupler-measurement.model';
import { ScaffoldCouplerAlert } from 'src/database/models/scaffold-coupler-alert.model';
import { DeviceLatestMeasurement } from 'src/database/models/device-latest-measurement.model';
import { AuthModule } from 'src/auth/auth.module';
import { SitesModule } from '../sites/sites.module';
import { MessagingModule } from 'src/common/messaging/messaging.module';
import { SpVendorModule } from 'src/sp-vendor/sp-vendor.module';
import { ScaffoldCouplerDevicesController } from './controllers/scaffold-coupler-devices.controller';
import { ScaffoldCouplerDevicesCmpController } from './controllers/scaffold-coupler-devices.cmp.controller';
import { ScaffoldCouplerDevicesService } from './services/scaffold-coupler-devices.service';
import { ScaffoldCouplerMeasurementsController } from './controllers/scaffold-coupler-measurements.controller';
import { ScaffoldCouplerMeasurementsService } from './services/scaffold-coupler-measurements.service';
import { ScaffoldCouplerAlertsController } from './controllers/scaffold-coupler-alerts.controller';
import { ScaffoldCouplerAlertsCmpController } from './controllers/scaffold-coupler-alerts.cmp.controller';
import { ScaffoldCouplerAlertsService } from './services/scaffold-coupler-alerts.service';
import { ScaffoldCouplerPullWorker } from './controllers/scaffold-coupler.pull.worker';
import { ScaffoldCouplerInsertWorker } from './controllers/scaffold-coupler.insert.worker';

/**
 * Module for Scaffold Coupler Monitoring devices
 * CIC 23. Scaffold Coupler monitoring system
 */
@Module({
  imports: [
    SequelizeModule.forFeature([
      ScaffoldCouplerDevice,
      ScaffoldCouplerMeasurement,
      ScaffoldCouplerAlert,
      DeviceLatestMeasurement,
    ]),
    AuthModule,
    SitesModule,
    MessagingModule,
    SpVendorModule,
  ],
  controllers: [
    ScaffoldCouplerDevicesController,
    ScaffoldCouplerDevicesCmpController,
    ScaffoldCouplerMeasurementsController,
    ScaffoldCouplerAlertsController,
    ScaffoldCouplerAlertsCmpController,
    ScaffoldCouplerPullWorker,
    ScaffoldCouplerInsertWorker,
  ],
  providers: [
    ScaffoldCouplerDevicesService,
    ScaffoldCouplerMeasurementsService,
    ScaffoldCouplerAlertsService,
  ],
  exports: [
    ScaffoldCouplerDevicesService,
    ScaffoldCouplerMeasurementsService,
    ScaffoldCouplerAlertsService,
  ],
})
export class ScaffoldCouplerMonitoringModule { }


