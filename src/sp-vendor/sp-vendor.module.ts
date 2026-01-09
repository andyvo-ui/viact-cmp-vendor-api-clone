import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { SpVendorPullWorker } from './sp-vendor.pull.worker';
import { SpVendorPullService } from './sp-vendor-pull.service';
import { SpVendorPullCronService } from './sp-vendor-pull-cron.service';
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
  providers: [SpVendorPullService, SpVendorPullCronService],
  exports: [SpVendorPullService],
})
export class SpVendorModule {}
