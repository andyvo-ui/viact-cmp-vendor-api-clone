import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { VrSafetyTrainingSession } from 'src/database/models/vr-safety-training-session.model';
import { VrTrainingSessionsController } from './controllers/vr-training-sessions.controller';
import { VrTrainingSessionsCmpController } from './controllers/vr-training-sessions.cmp.controller';
import { VrTrainingSessionsService } from './services/vr-training-sessions.service';
import { VrTrainingPullWorker } from './controllers/vr-training.pull.worker';
import { SitesModule } from '../sites/sites.module';
import { SpVendorModule } from 'src/sp-vendor/sp-vendor.module';
import { MessagingModule } from 'src/common/messaging/messaging.module';
import { AuthModule } from 'src/auth/auth.module';

@Module({
  imports: [
    SequelizeModule.forFeature([VrSafetyTrainingSession]),
    SitesModule,
    SpVendorModule,
    MessagingModule,
    AuthModule,
  ],
  controllers: [
    VrTrainingSessionsController,
    VrTrainingSessionsCmpController,
    VrTrainingPullWorker,
  ],
  providers: [VrTrainingSessionsService],
  exports: [VrTrainingSessionsService],
})
export class VrTrainingModule { }


