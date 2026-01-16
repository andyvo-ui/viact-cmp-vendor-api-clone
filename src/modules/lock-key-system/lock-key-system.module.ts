import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { LockKeyDevicesController } from './controllers/lock-key-devices.controller';
import { LockKeyAlertsController } from './controllers/lock-key-alerts.controller';
import { LockKeyMeasurementsController } from './controllers/lock-key-measurements.controller';
import { LockKeyDevicesCmpController } from './controllers/lock-key-devices.cmp.controller';
import { LockKeyAlertsCmpController } from './controllers/lock-key-alerts.cmp.controller';
import { LockKeyMeasurementsCmpController } from './controllers/lock-key-measurements.cmp.controller';
import { LockKeyPullWorker } from './controllers/lock-key.pull.worker';
import { LockKeyDevicesService } from './services/lock-key-devices.service';
import { LockKeyAlertsService } from './services/lock-key-alerts.service';
import { LockKeyMeasurementsService } from './services/lock-key-measurements.service';
import { LockKeyDevice } from 'src/database/models/lock-key-device.model';
import { LockKeyAlert } from 'src/database/models/lock-key-alert.model';
import { LockKeyMeasurement } from 'src/database/models/lock-key-measurement.model';
import { DeviceLatestMeasurement } from 'src/database/models/device-latest-measurement.model';
import { AuthModule } from 'src/auth/auth.module';
import { SitesModule } from '../sites/sites.module';
import { MessagingModule } from 'src/common/messaging/messaging.module';
import { SpVendorModule } from 'src/sp-vendor/sp-vendor.module';
import { LockKeyInsertWorker } from './controllers/lock-key.insert.worker';

/**
 * Module for Lock & Key System device data, alerts, and measurements
 * CIC 19. Hazardous areas access control by electronic lock and key system (eLock, Smart Lock)
 */
@Module({
  imports: [
    SequelizeModule.forFeature([
      LockKeyDevice,
      LockKeyAlert,
      LockKeyMeasurement,
      DeviceLatestMeasurement,
    ]),
    AuthModule,
    SitesModule,
    MessagingModule,
    SpVendorModule,
  ],
  controllers: [
    LockKeyDevicesController,
    LockKeyAlertsController,
    LockKeyMeasurementsController,
    LockKeyDevicesCmpController,
    LockKeyAlertsCmpController,
    LockKeyMeasurementsCmpController,
    LockKeyPullWorker,
    LockKeyInsertWorker,
  ],
  providers: [LockKeyDevicesService, LockKeyAlertsService, LockKeyMeasurementsService],
  exports: [LockKeyDevicesService, LockKeyAlertsService, LockKeyMeasurementsService],
})
export class LockKeySystemModule {}
