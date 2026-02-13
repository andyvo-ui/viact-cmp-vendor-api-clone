import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { HttpModule } from '@nestjs/axios';
import { SoftwareController } from './controllers/software.controller';
import { SoftwareService } from './services/software.service';
import { SoftwareInsertWorker } from './controllers/software.insert.worker';
import { MapSoftwareCmpController } from './controllers/map-software.cmp.controller';
import { MapSoftwareService } from './services/map-software.service';
import { EPermit } from 'src/database/models/e-permit.model';
import { DigitalTrackingDevice } from 'src/database/models/digital-tracking-device.model';
import { VrSafetyTrainingSession } from 'src/database/models/vr-safety-training-session.model';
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
    SequelizeModule.forFeature([
      EPermit,
      DigitalTrackingDevice,
      VrSafetyTrainingSession,
    ]),
    EPermitModule,
    DigitalTrackingModule,
    VrTrainingModule,
    SitesModule,
    AuthModule,
    HttpModule,
  ],
  controllers: [SoftwareController, SoftwareInsertWorker, MapSoftwareCmpController],
  providers: [SoftwareService, MapSoftwareService],
  exports: [SoftwareService],
})
export class SoftwareModule {}

