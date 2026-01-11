import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { DigitalTrackingDevicesController } from './controllers/digital-tracking-devices.controller';
import { DigitalTrackingDevicesService } from './services/digital-tracking-devices.service';
import { DigitalTrackingDevice } from 'src/database/models/digital-tracking-device.model';
import { DigitalTrackingAlert } from 'src/database/models/digital-tracking-alert.model';
import { DigitalTrackingAlertsService } from './services/digital-tracking-alerts.service';
import { DigitalTrackingAlertsController } from './controllers/digital-tracking-alerts.controller';
import { DigitalTrackingPullWorker } from './controllers/digital-tracking.pull.worker';
import { AuthModule } from 'src/auth/auth.module';
import { SitesModule } from '../sites/sites.module';
import { MessagingModule } from 'src/common/messaging/messaging.module';
import { SpVendorModule } from 'src/sp-vendor/sp-vendor.module';

/**
 * Module for Digital Tracking System device data
 * CIC 21. Digitalised Tracking System for tools and equipment
 */
@Module({
  imports: [
    SequelizeModule.forFeature([DigitalTrackingDevice, DigitalTrackingAlert]),
    AuthModule,
    SitesModule,
    MessagingModule,
    SpVendorModule,
  ],
  controllers: [DigitalTrackingDevicesController, DigitalTrackingAlertsController, DigitalTrackingPullWorker],
  providers: [DigitalTrackingDevicesService, DigitalTrackingAlertsService],
  exports: [DigitalTrackingDevicesService, DigitalTrackingAlertsService],
})
export class DigitalTrackingModule { }
