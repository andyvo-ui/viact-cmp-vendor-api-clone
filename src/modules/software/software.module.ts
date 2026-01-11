import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { SoftwareController } from './controllers/software.controller';
import { SoftwareService } from './services/software.service';
import { SoftwareInsertWorker } from './controllers/software.insert.worker';
import { EPermitModule } from '../e-permit/e-permit.module';
import { DigitalTrackingModule } from '../digital-tracking/digital-tracking.module';
import { VrTrainingModule } from '../vr-training/vr-training.module';
import { SitesModule } from '../sites/sites.module';
import { AuthModule } from 'src/auth/auth.module';

/**
 * Module for unified software data push from SP vendor
 * Provides unified APIs for e-permit, digitalised-tracking-system, and vr-training
 * API 5.2 Software APIs
 */
@Module({
  imports: [
    EPermitModule,
    DigitalTrackingModule,
    VrTrainingModule,
    SitesModule,
    AuthModule,
    HttpModule,
  ],
  controllers: [SoftwareController, SoftwareInsertWorker],
  providers: [SoftwareService],
  exports: [SoftwareService],
})
export class SoftwareModule {}

