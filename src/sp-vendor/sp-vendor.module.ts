import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { SpVendorPullWorker } from './sp-vendor.pull.worker';
import { SpVendorPullService } from './sp-vendor-pull.service';
import { SpVendorPullCronService } from './jobs/sp-vendor-pull-cron.service';
import { MobilePlantPullCronService } from './jobs/mobile-plant-pull-cron.service';
import { VrTrainingPullCronService } from './jobs/vr-training-pull-cron.service';
import { TowerCranePullCronService } from './jobs/tower-crane-pull-cron.service';
import { SmartMonitoringPullCronService } from './jobs/smart-monitoring-pull-cron.service';
import { ScaffoldCouplerPullCronService } from './jobs/scaffold-coupler-pull-cron.service';
import { LockKeyPullCronService } from './jobs/lock-key-pull-cron.service';
import { EPermitPullCronService } from './jobs/e-permit-pull-cron.service';
import { DigitalTrackingPullCronService } from './jobs/digital-tracking-pull-cron.service';
import { ConfinedSpacePullCronService } from './jobs/confined-space-pull-cron.service';
import { AiMonitoringPullCronService } from './jobs/ai-monitoring-pull-cron.service';
import { MewpPullCronService } from './jobs/mewp-pull-cron.service';
import { SitesModule } from 'src/modules/sites/sites.module';
import { MessagingModule } from 'src/common/messaging/messaging.module';

/**
 * Module for SP Vendor integration
 * Handles pulling data from SP Vendor API and routing to appropriate workers
 * Includes cron jobs for periodic measurement pulls
 * Note: ScheduleModule.forRoot() is called in app.module.ts
 */
@Module({
  imports: [
    ConfigModule,
    SitesModule,
    MessagingModule,
  ],
  controllers: [SpVendorPullWorker],
  providers: [
    SpVendorPullService,
    SpVendorPullCronService,
    MobilePlantPullCronService,
    VrTrainingPullCronService,
    TowerCranePullCronService,
    SmartMonitoringPullCronService,
    ScaffoldCouplerPullCronService,
    LockKeyPullCronService,
    EPermitPullCronService,
    DigitalTrackingPullCronService,
    ConfinedSpacePullCronService,
    AiMonitoringPullCronService,
    MewpPullCronService,
  ],
  exports: [SpVendorPullService],
})
export class SpVendorModule {}
