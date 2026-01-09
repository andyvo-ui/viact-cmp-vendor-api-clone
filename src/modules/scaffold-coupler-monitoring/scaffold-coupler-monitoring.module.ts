import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { ScaffoldCouplerDevice } from 'src/database/models/scaffold-coupler-device.model';
import { ScaffoldCouplerMeasurement } from 'src/database/models/scaffold-coupler-measurement.model';
import { ScaffoldCouplerAlert } from 'src/database/models/scaffold-coupler-alert.model';
import { AuthModule } from 'src/auth/auth.module';
import { SitesModule } from '../sites/sites.module';
import { MessagingModule } from 'src/common/messaging/messaging.module';
import { ScaffoldCouplerDevicesController } from './controllers/scaffold-coupler-devices.controller';
import { ScaffoldCouplerDevicesService } from './services/scaffold-coupler-devices.service';
import { ScaffoldCouplerMeasurementsController } from './controllers/scaffold-coupler-measurements.controller';
import { ScaffoldCouplerMeasurementsService } from './services/scaffold-coupler-measurements.service';
import { ScaffoldCouplerAlertsController } from './controllers/scaffold-coupler-alerts.controller';
import { ScaffoldCouplerAlertsService } from './services/scaffold-coupler-alerts.service';
import { ScaffoldCouplerInsertWorker } from './controllers/scaffold-coupler.insert.worker';

/**
 * Module for Scaffold Coupler Monitoring devices
 * CIC 23. Scaffold Coupler monitoring system
 */
@Module({
  imports: [
    SequelizeModule.forFeature([ScaffoldCouplerDevice, ScaffoldCouplerMeasurement, ScaffoldCouplerAlert]),
    AuthModule,
    SitesModule,
    MessagingModule,
  ],
  controllers: [
    ScaffoldCouplerDevicesController,
    ScaffoldCouplerMeasurementsController,
    ScaffoldCouplerAlertsController,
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
export class ScaffoldCouplerMonitoringModule {}


