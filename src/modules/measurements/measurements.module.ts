import { Module } from '@nestjs/common';
import { MeasurementsController } from './controllers/measurements.controller';
import { MeasurementsLatestWorker } from './controllers/measurements.latest.worker';
import { MeasurementsService } from './services/measurements.service';
import { SmartMonitoringDevicesModule } from '../smart-monitoring/smart-monitoring-devices.module';
import { AiMonitoringModule } from '../ai-monitoring/ai-monitoring.module';
import { TowerCraneModule } from '../tower-crane/tower-crane.module';
import { MobilePlantModule } from '../mobile-plant/mobile-plant.module';
import { ConfinedSpaceMonitoringModule } from '../confined-space-monitoring/confined-space-monitoring.module';
import { LockKeySystemModule } from '../lock-key-system/lock-key-system.module';
import { ScaffoldCouplerMonitoringModule } from '../scaffold-coupler-monitoring/scaffold-coupler-monitoring.module';
import { HttpModule } from '@nestjs/axios';
import { SequelizeModule } from '@nestjs/sequelize';
import { DeviceLatestMeasurement } from 'src/database/models/device-latest-measurement.model';
import { LatestMeasurementsService } from './services/latest-measurements.service';
import { SitesModule } from 'src/modules/sites/sites.module';

/**
 * Module for unified measurement push from SP vendor
 * API 6.1.1 Measurement-001 Push 4S IoT device's measurement continuously
 */
@Module({
  imports: [
    SequelizeModule.forFeature([DeviceLatestMeasurement]),
    SmartMonitoringDevicesModule,
    AiMonitoringModule,
    TowerCraneModule,
    MobilePlantModule,
    ConfinedSpaceMonitoringModule,
    LockKeySystemModule,
    ScaffoldCouplerMonitoringModule,
    SitesModule,
    HttpModule,
  ],
  controllers: [MeasurementsController, MeasurementsLatestWorker],
  providers: [MeasurementsService, LatestMeasurementsService],
  exports: [MeasurementsService, LatestMeasurementsService],
})
export class MeasurementsModule {}
