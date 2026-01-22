import { Module } from '@nestjs/common';
import { DevicesController } from './controllers/devices.controller';
import { DevicesInsertWorker } from './controllers/devices.insert.worker';
import { DevicesService } from './services/devices.service';
import { AiMonitoringModule } from '../ai-monitoring/ai-monitoring.module';
import { ConfinedSpaceMonitoringModule } from '../confined-space-monitoring/confined-space-monitoring.module';
import { LockKeySystemModule } from '../lock-key-system/lock-key-system.module';
import { ScaffoldCouplerMonitoringModule } from '../scaffold-coupler-monitoring/scaffold-coupler-monitoring.module';
import { EPermitModule } from '../e-permit/e-permit.module';
import { SmartMonitoringDevicesModule } from '../smart-monitoring/smart-monitoring-devices.module';
import { TowerCraneModule } from '../tower-crane/tower-crane.module';
import { MobilePlantModule } from '../mobile-plant/mobile-plant.module';
import { DigitalTrackingModule } from '../digital-tracking/digital-tracking.module';
import { VrTrainingModule } from '../vr-training/vr-training.module';
import { MewpSgdModule } from '../mewp-sgd/mewp-sgd.module';

import { HttpModule } from '@nestjs/axios';

/**
 * Module for unified device push from SP vendor
 */
@Module({
  imports: [
    AiMonitoringModule,
    ConfinedSpaceMonitoringModule,
    LockKeySystemModule,
    ScaffoldCouplerMonitoringModule,
    EPermitModule,
    SmartMonitoringDevicesModule,
    TowerCraneModule,
    MobilePlantModule,
    DigitalTrackingModule,
    VrTrainingModule,
    MewpSgdModule,
    HttpModule,
  ],
  controllers: [DevicesController, DevicesInsertWorker],
  providers: [DevicesService],
  exports: [DevicesService],
})
export class DevicesModule {}

