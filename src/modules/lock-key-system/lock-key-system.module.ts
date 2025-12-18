import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { LockKeyDevicesController } from './controllers/lock-key-devices.controller';
import { LockKeyAlertsController } from './controllers/lock-key-alerts.controller';
import { LockKeyMeasurementsController } from './controllers/lock-key-measurements.controller';
import { LockKeyDevicesService } from './services/lock-key-devices.service';
import { LockKeyAlertsService } from './services/lock-key-alerts.service';
import { LockKeyMeasurementsService } from './services/lock-key-measurements.service';
import { LockKeyDevice } from 'src/database/models/lock-key-device.model';
import { LockKeyAlert } from 'src/database/models/lock-key-alert.model';
import { LockKeyMeasurement } from 'src/database/models/lock-key-measurement.model';
import { AuthModule } from 'src/auth/auth.module';
import { OrganizationsModule } from '../organizations/organizations.module';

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
    ]),
    AuthModule,
    OrganizationsModule,
  ],
  controllers: [
    LockKeyDevicesController,
    LockKeyAlertsController,
    LockKeyMeasurementsController,
  ],
  providers: [
    LockKeyDevicesService,
    LockKeyAlertsService,
    LockKeyMeasurementsService,
  ],
  exports: [
    LockKeyDevicesService,
    LockKeyAlertsService,
    LockKeyMeasurementsService,
  ],
})
export class LockKeySystemModule {}

