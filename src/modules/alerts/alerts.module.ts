import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { UnifiedAlert } from 'src/database/models/unified-alert.model';
import { SmartMonitoringDeviceAlert } from 'src/database/models/smart-monitoring-device-alert.model';
import { AiMonitoringDeviceAlert } from 'src/database/models/ai-monitoring-alert.model';
import { ConfinedSpaceAlert } from 'src/database/models/confined-space-alert.model';
import { LockKeyAlert } from 'src/database/models/lock-key-alert.model';
import { ScaffoldCouplerAlert } from 'src/database/models/scaffold-coupler-alert.model';
import { EPermitAlert } from 'src/database/models/e-permit-alert.model';
import { MobilePlantDeviceAlert } from 'src/database/models/mobile-plant-alert.model';
import { TowerCraneDeviceAlert } from 'src/database/models/tower-crane-alert.model';
import { MewpAlert } from 'src/database/models/mewp-alert.model';
import { DigitalTrackingAlert } from 'src/database/models/digital-tracking-alert.model';
import { UnifiedDevice } from 'src/database/models/unified-device.model';
import { AlertsController } from './controllers/alerts.controller';
import { UnifiedAlertsController } from './controllers/unified-alerts.controller';
import { UnifiedAlertsCmpController } from './controllers/unified-alerts.cmp.controller';
import { AlertsService } from './services/alerts.service';
import { UnifiedAlertsService } from './services/unified-alerts.service';
import { AuthModule } from 'src/auth/auth.module';
import { SitesModule } from '../sites/sites.module';
import { SmartMonitoringDevicesModule } from '../smart-monitoring/smart-monitoring-devices.module';
import { AiMonitoringModule } from '../ai-monitoring/ai-monitoring.module';
import { ConfinedSpaceMonitoringModule } from '../confined-space-monitoring/confined-space-monitoring.module';
import { LockKeySystemModule } from '../lock-key-system/lock-key-system.module';
import { ScaffoldCouplerMonitoringModule } from '../scaffold-coupler-monitoring/scaffold-coupler-monitoring.module';
import { EPermitModule } from '../e-permit/e-permit.module';
import { MobilePlantModule } from '../mobile-plant/mobile-plant.module';
import { TowerCraneModule } from '../tower-crane/tower-crane.module';
import { MewpSgdModule } from '../mewp-sgd/mewp-sgd.module';
import { DigitalTrackingModule } from '../digital-tracking/digital-tracking.module';

/**
 * Module for generic alerts and unified alert push from SP vendor
 * Stores alerts that are not defined as specific alerts of any existing device
 * Also provides unified endpoint for routing alerts based on category4S
 */
@Module({
  imports: [
    SequelizeModule.forFeature([
      UnifiedAlert,
      UnifiedDevice,
      SmartMonitoringDeviceAlert,
      AiMonitoringDeviceAlert,
      ConfinedSpaceAlert,
      LockKeyAlert,
      ScaffoldCouplerAlert,
      EPermitAlert,
      MobilePlantDeviceAlert,
      TowerCraneDeviceAlert,
      MewpAlert,
      DigitalTrackingAlert,
    ]),
    AuthModule,
    SitesModule,
    SmartMonitoringDevicesModule,
    AiMonitoringModule,
    ConfinedSpaceMonitoringModule,
    LockKeySystemModule,
    ScaffoldCouplerMonitoringModule,
    EPermitModule,
    MobilePlantModule,
    TowerCraneModule,
    MewpSgdModule,
    DigitalTrackingModule,
  ],
  controllers: [AlertsController, UnifiedAlertsController, UnifiedAlertsCmpController],
  providers: [AlertsService, UnifiedAlertsService],
  exports: [AlertsService, UnifiedAlertsService],
})
export class AlertsModule {}
