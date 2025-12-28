import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { ScheduleModule } from '@nestjs/schedule';
import { HttpModule } from '@nestjs/axios';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AiMonitoringDevicesController } from './controllers/ai-monitoring-devices.controller';
import { AiMonitoringAlertsController } from './controllers/ai-monitoring-alerts.controller';
import { AiMonitoringMeasurementsController } from './controllers/ai-monitoring-measurements.controller';
import { AiMonitoringAlertsCmpController } from './controllers/ai-monitoring-alerts.cmp.controller';
import { AiMonitoringDevicesCmpController } from './controllers/ai-monitoring-devices.cmp.controller';
import { AiMonitoringMeasurementsCmpController } from './controllers/ai-monitoring-measurements.cmp.controller';
import { AiMonitoringInsertWorker } from './controllers/ai-monitoring.insert.worker';
import { AiMonitoringDevicesService } from './services/ai-monitoring-devices.service';
import { AiMonitoringAlertsService } from './services/ai-monitoring-alerts.service';
import { AiMonitoringMeasurementsService } from './services/ai-monitoring-measurements.service';
import { AiMonitoringPullCronService } from './services/ai-monitoring-pull-cron.service';
import { AiMonitoringDevice } from 'src/database/models/ai-monitoring-device.model';
import { AiMonitoringDeviceAlert } from 'src/database/models/ai-monitoring-alert.model';
import { AiMonitoringMeasurement } from 'src/database/models/ai-monitoring-measurement.model';
import { AuthModule } from '../../auth/auth.module';
import { OrganizationsModule } from '../organizations/organizations.module';
import { SitesModule } from '../sites/sites.module';
import { getRabbitMqClientConfig } from 'src/config/rabbitmq.config';
import { MessagingModule } from 'src/common/messaging/messaging.module';
import { AiMonitoringPullWorker } from './controllers/ai-monitoring.pull.worker';

/**
 * Module for AI Monitoring device data, alerts, and measurements
 * Includes messaging architecture with RabbitMQ for high-performance processing
 */
@Module({
  imports: [
    SequelizeModule.forFeature([
      AiMonitoringDevice,
      AiMonitoringDeviceAlert,
      AiMonitoringMeasurement,
    ]),
    ScheduleModule.forRoot(),
    HttpModule,
    AuthModule,
    OrganizationsModule,
    SitesModule,
    // ClientsModule.registerAsync([
    //   {
    //     name: 'AI_MONITORING_SERVICE',
    //     useFactory: (configService: ConfigService) => getRabbitMqClientConfig(configService),
    //     inject: [ConfigService],
    //   },
    // ]),
    MessagingModule,
  ],
  controllers: [
    AiMonitoringDevicesController,
    AiMonitoringAlertsController,
    AiMonitoringMeasurementsController,
    AiMonitoringAlertsCmpController,
    AiMonitoringDevicesCmpController,
    AiMonitoringMeasurementsCmpController,
    AiMonitoringInsertWorker,
    AiMonitoringPullWorker,
  ],
  providers: [
    AiMonitoringDevicesService,
    AiMonitoringAlertsService,
    AiMonitoringMeasurementsService,
    AiMonitoringPullCronService,
  ],
  exports: [AiMonitoringDevicesService, AiMonitoringAlertsService, AiMonitoringMeasurementsService],
})
export class AiMonitoringModule {}
