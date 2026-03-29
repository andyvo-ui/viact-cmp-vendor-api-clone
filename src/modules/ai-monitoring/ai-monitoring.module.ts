import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { HttpModule } from '@nestjs/axios';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AiMonitoringDevicesController } from './controllers/ai-monitoring-devices.controller';
import { AiMonitoringAlertsController } from './controllers/ai-monitoring-alerts.controller';
import { AiMonitoringMeasurementsController } from './controllers/ai-monitoring-measurements.controller';
import { AiMonitoringAlertsCmpController } from './controllers/ai-monitoring-alerts.cmp.controller';
import { AiMonitoringDevicesCmpController } from './controllers/ai-monitoring-devices.cmp.controller';
import { AiMonitoringMeasurementsCmpController } from './controllers/ai-monitoring-measurements.cmp.controller';
import { AiMonitoringDetectionController } from './controllers/ai-monitoring-detection.controller';
import { AiMonitoringPullWorker } from './controllers/ai-monitoring.pull.worker';
import { AiMonitoringDevicesService } from './services/ai-monitoring-devices.service';
import { AiMonitoringAlertsService } from './services/ai-monitoring-alerts.service';
import { AiMonitoringMeasurementsService } from './services/ai-monitoring-measurements.service';
import { AiMonitoringDevice } from 'src/database/models/ai-monitoring-device.model';
import { AiMonitoringDeviceAlert } from 'src/database/models/ai-monitoring-alert.model';
import { AiMonitoringMeasurement } from 'src/database/models/ai-monitoring-measurement.model';
import { DeviceLatestMeasurement } from 'src/database/models/device-latest-measurement.model';
import { Company } from 'src/database/models/company.model';
import { Monitor } from 'src/database/models/monitor.model';
import { Engine } from 'src/database/models/engine.model';
import { AuthModule } from '../../auth/auth.module';
import { OrganizationsModule } from '../organizations/organizations.module';
import { SitesModule } from '../sites/sites.module';
import { MessagingModule } from 'src/common/messaging/messaging.module';
import { SpVendorModule } from 'src/sp-vendor/sp-vendor.module';
import { AiMonitoringInsertWorker } from './controllers/ai-monitoring.insert.worker';

/**
 * Module for AI Monitoring device data, alerts, and measurements
 * Includes messaging architecture with RabbitMQ for high-performance processing
 * Note: ScheduleModule.forRoot() is called in app.module.ts
 */
@Module({
  imports: [
    SequelizeModule.forFeature([
      AiMonitoringDevice,
      AiMonitoringDeviceAlert,
      AiMonitoringMeasurement,
      DeviceLatestMeasurement,
      Company,
      Monitor,
      Engine,
    ]),
    HttpModule,
    AuthModule,
    OrganizationsModule,
    SitesModule,
    MessagingModule,
    SpVendorModule,
  ],
  controllers: [
    AiMonitoringDevicesController,
    AiMonitoringAlertsController,
    AiMonitoringMeasurementsController,
    AiMonitoringAlertsCmpController,
    AiMonitoringDevicesCmpController,
    AiMonitoringMeasurementsCmpController,
    AiMonitoringDetectionController,
    AiMonitoringPullWorker,
    AiMonitoringInsertWorker,
  ],
  providers: [
    AiMonitoringDevicesService,
    AiMonitoringAlertsService,
    AiMonitoringMeasurementsService,
  ],
  exports: [AiMonitoringDevicesService, AiMonitoringAlertsService, AiMonitoringMeasurementsService],
})
export class AiMonitoringModule {}
