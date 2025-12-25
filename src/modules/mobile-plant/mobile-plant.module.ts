import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { MobilePlantDevicesController } from './controllers/mobile-plant-devices.controller';
import { MobilePlantAlertsController } from './controllers/mobile-plant-alerts.controller';
import { MobilePlantMeasurementsController } from './controllers/mobile-plant-measurements.controller';
import { MobilePlantDevicesService } from './services/mobile-plant-devices.service';
import { MobilePlantAlertsService } from './services/mobile-plant-alerts.service';
import { MobilePlantMeasurementsService } from './services/mobile-plant-measurements.service';
import { MobilePlantDevice } from 'src/database/models/mobile-plant-device.model';
import { MobilePlantDeviceAlert } from 'src/database/models/mobile-plant-alert.model';
import { MobilePlantMeasurement } from 'src/database/models/mobile-plant-measurement.model';
import { AuthModule } from 'src/auth/auth.module';
import { OrganizationsModule } from '../organizations/organizations.module';
import { SitesModule } from '../sites/sites.module';

/**
 * Module for Mobile Plant device data, alerts, and measurements
 */
@Module({
  imports: [
    SequelizeModule.forFeature([MobilePlantDevice, MobilePlantDeviceAlert, MobilePlantMeasurement]),
    AuthModule,
    OrganizationsModule,
    SitesModule,
  ],
  controllers: [MobilePlantDevicesController, MobilePlantAlertsController, MobilePlantMeasurementsController],
  providers: [MobilePlantDevicesService, MobilePlantAlertsService, MobilePlantMeasurementsService],
  exports: [MobilePlantDevicesService, MobilePlantAlertsService, MobilePlantMeasurementsService],
})
export class MobilePlantModule {}


