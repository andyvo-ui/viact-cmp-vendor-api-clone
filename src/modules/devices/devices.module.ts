import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { DevicesController } from './controllers/devices.controller';
import { DevicesInsertWorker } from './controllers/devices.insert.worker';
import { UnifiedDevicesCmpController } from './controllers/unified-devices.cmp.controller';
import { MapDevicesCmpController } from './controllers/devices.cmp.controller';
import { DevicesService } from './services/devices.service';
import { UnifiedDevicesService } from './services/unified-devices.service';
import { MapDevicesService } from './services/map-devices.service';
import { UnifiedDevice } from 'src/database/models/unified-device.model';
import { DeviceLatestMeasurement } from 'src/database/models/device-latest-measurement.model';
import { SmartMonitoringDevice } from 'src/database/models/smart-monitoring-device.model';
import { AiMonitoringDevice } from 'src/database/models/ai-monitoring-device.model';
import { ConfinedSpaceDevice } from 'src/database/models/confined-space-device.model';
import { LockKeyDevice } from 'src/database/models/lock-key-device.model';
import { ScaffoldCouplerDevice } from 'src/database/models/scaffold-coupler-device.model';
import { TowerCraneDevice } from 'src/database/models/tower-crane-device.model';
import { MobilePlantDevice } from 'src/database/models/mobile-plant-device.model';
import { MewpDevice } from 'src/database/models/mewp-device.model';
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
import { SitesModule } from '../sites/sites.module';

import { HttpModule } from '@nestjs/axios';

/**
 * Module for unified device push from SP vendor
 */
@Module({
  imports: [
    SequelizeModule.forFeature([
      UnifiedDevice,
      DeviceLatestMeasurement,
      SmartMonitoringDevice,
      AiMonitoringDevice,
      ConfinedSpaceDevice,
      LockKeyDevice,
      ScaffoldCouplerDevice,
      TowerCraneDevice,
      MobilePlantDevice,
      MewpDevice,
    ]),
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
    SitesModule,
    HttpModule,
  ],
  controllers: [
    DevicesController,
    DevicesInsertWorker,
    UnifiedDevicesCmpController,
    MapDevicesCmpController,
  ],
  providers: [DevicesService, UnifiedDevicesService, MapDevicesService],
  exports: [DevicesService],
})
export class DevicesModule { }

