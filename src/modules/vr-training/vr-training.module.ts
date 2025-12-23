import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { VrSafetyTrainingSession } from 'src/database/models/vr-safety-training-session.model';
import { VrTrainingSessionsController } from './controllers/vr-training-sessions.controller';
import { VrTrainingSessionsService } from './services/vr-training-sessions.service';
import { OrganizationsModule } from '../organizations/organizations.module';

@Module({
  imports: [SequelizeModule.forFeature([VrSafetyTrainingSession]), OrganizationsModule],
  controllers: [VrTrainingSessionsController],
  providers: [VrTrainingSessionsService],
})
export class VrTrainingModule {}


