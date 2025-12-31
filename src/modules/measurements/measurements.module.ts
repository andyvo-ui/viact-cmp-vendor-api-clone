import { Module } from '@nestjs/common';
import { MeasurementsController } from './controllers/measurements.controller';
import { MeasurementsService } from './services/measurements.service';
import { SmartMonitoringDevicesModule } from '../smart-monitoring/smart-monitoring-devices.module';
import { AiMonitoringModule } from '../ai-monitoring/ai-monitoring.module';
import { TowerCraneModule } from '../tower-crane/tower-crane.module';
import { MobilePlantModule } from '../mobile-plant/mobile-plant.module';
import { ConfinedSpaceMonitoringModule } from '../confined-space-monitoring/confined-space-monitoring.module';
import { LockKeySystemModule } from '../lock-key-system/lock-key-system.module';
import { ScaffoldCouplerMonitoringModule } from '../scaffold-coupler-monitoring/scaffold-coupler-monitoring.module';
import { HttpModule } from '@nestjs/axios';

/**
 * Module for unified measurement push from SP vendor
 * API 6.1.1 Measurement-001 Push 4S IoT device's measurement continuously
 */
@Module({
  imports: [
    SmartMonitoringDevicesModule,
    AiMonitoringModule,
    TowerCraneModule,
    MobilePlantModule,
    ConfinedSpaceMonitoringModule,
    LockKeySystemModule,
    ScaffoldCouplerMonitoringModule,
    HttpModule,
  ],
  controllers: [MeasurementsController],
  providers: [MeasurementsService],
  exports: [MeasurementsService],
})
export class MeasurementsModule {}
