import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { VrSafetyTrainingSession } from 'src/database/models/vr-safety-training-session.model';
import { VrTrainingSessionsController } from './controllers/vr-training-sessions.controller';
import { VrTrainingSessionsService } from './services/vr-training-sessions.service';
import { SitesModule } from '../sites/sites.module';

@Module({
  imports: [SequelizeModule.forFeature([VrSafetyTrainingSession]), SitesModule],
  controllers: [VrTrainingSessionsController],
  providers: [VrTrainingSessionsService],
  exports: [VrTrainingSessionsService],
})
export class VrTrainingModule {}


