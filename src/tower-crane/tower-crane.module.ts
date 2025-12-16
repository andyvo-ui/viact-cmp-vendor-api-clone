import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { TowerCraneDevicesController } from './controllers/tower-crane-devices.controller';
import { TowerCraneAlertsController } from './controllers/tower-crane-alerts.controller';
import { TowerCraneMeasurementsController } from './controllers/tower-crane-measurements.controller';
import { TowerCraneDevicesService } from './services/tower-crane-devices.service';
import { TowerCraneAlertsService } from './services/tower-crane-alerts.service';
import { TowerCraneMeasurementsService } from './services/tower-crane-measurements.service';
import { TowerCraneDevice } from '../database/models/tower-crane-device.model';
import { TowerCraneDeviceAlert } from '../database/models/tower-crane-alert.model';
import { TowerCraneMeasurement } from '../database/models/tower-crane-measurement.model';
import { AuthModule } from '../auth/auth.module';
import { OrganizationsModule } from '../organizations/organizations.module';

/**
 * Module for Tower Crane device data, alerts, and measurements
 */
@Module({
  imports: [
    SequelizeModule.forFeature([TowerCraneDevice, TowerCraneDeviceAlert, TowerCraneMeasurement]),
    AuthModule,
    OrganizationsModule,
  ],
  controllers: [TowerCraneDevicesController, TowerCraneAlertsController, TowerCraneMeasurementsController],
  providers: [TowerCraneDevicesService, TowerCraneAlertsService, TowerCraneMeasurementsService],
  exports: [TowerCraneDevicesService, TowerCraneAlertsService, TowerCraneMeasurementsService],
})
export class TowerCraneModule {}


