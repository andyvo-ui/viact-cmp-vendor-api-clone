import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { ConfinedSpaceDevicesController } from './controllers/confined-space-devices.controller';
import { ConfinedSpaceAlertsController } from './controllers/confined-space-alerts.controller';
import { ConfinedSpaceMeasurementsController } from './controllers/confined-space-measurements.controller';
import { ConfinedSpaceDevicesService } from './services/confined-space-devices.service';
import { ConfinedSpaceAlertsService } from './services/confined-space-alerts.service';
import { ConfinedSpaceMeasurementsService } from './services/confined-space-measurements.service';
import { ConfinedSpaceDevice } from 'src/database/models/confined-space-device.model';
import { ConfinedSpaceAlert } from 'src/database/models/confined-space-alert.model';
import { ConfinedSpaceMeasurement } from 'src/database/models/confined-space-measurement.model';
import { AuthModule } from 'src/auth/auth.module';
import { OrganizationsModule } from '../organizations/organizations.module';

/**
 * Module for Confined Space Monitoring device data, alerts, and measurements
 * CIC 18. Confined space monitoring system (Gas sensor)
 */
@Module({
  imports: [
    SequelizeModule.forFeature([
      ConfinedSpaceDevice,
      ConfinedSpaceAlert,
      ConfinedSpaceMeasurement,
    ]),
    AuthModule,
    OrganizationsModule,
  ],
  controllers: [
    ConfinedSpaceDevicesController,
    ConfinedSpaceAlertsController,
    ConfinedSpaceMeasurementsController,
  ],
  providers: [
    ConfinedSpaceDevicesService,
    ConfinedSpaceAlertsService,
    ConfinedSpaceMeasurementsService,
  ],
  exports: [
    ConfinedSpaceDevicesService,
    ConfinedSpaceAlertsService,
    ConfinedSpaceMeasurementsService,
  ],
})
export class ConfinedSpaceMonitoringModule {}


