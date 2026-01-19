import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { EPermitController } from './controllers/e-permit.controller';
import { EPermitCmpController } from './controllers/e-permit.cmp.controller';
import { EPermitAlertsCmpController } from './controllers/e-permit-alerts.cmp.controller';
import { EPermitInsertWorker } from './controllers/e-permit.insert.worker';
import { EPermitPullWorker } from './controllers/e-permit.pull.worker';
import { EPermitService } from './services/e-permit.service';
import { EPermitAlertsService } from './services/e-permit-alerts.service';
import { EPermit } from 'src/database/models/e-permit.model';
import { EPermitAlert } from 'src/database/models/e-permit-alert.model';
import { AuthModule } from 'src/auth/auth.module';
import { SitesModule } from '../sites/sites.module';
import { MessagingModule } from 'src/common/messaging/messaging.module';
import { SpVendorModule } from 'src/sp-vendor/sp-vendor.module';

/**
 * Module for E-Permit (Electronic Permit-to-Work) Management
 * 20.1SW-PTW-001 Push E-Permit data
 * 20.2SW-PTW-002 Delete E-Permit data
 * 20.3SW-PTW-003 Push alerts data
 * 20.4SW-PTW-004 Push alert handling status
 */
@Module({
  imports: [
    SequelizeModule.forFeature([EPermit, EPermitAlert]),
    AuthModule,
    SitesModule,
    MessagingModule,
    SpVendorModule,
  ],
  controllers: [
    EPermitController,
    EPermitCmpController,
    EPermitAlertsCmpController,
    EPermitInsertWorker,
    EPermitPullWorker,
  ],
  providers: [EPermitService, EPermitAlertsService],
  exports: [EPermitService, EPermitAlertsService],
})
export class EPermitModule {}

