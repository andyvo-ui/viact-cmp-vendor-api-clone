import { AuthModule } from 'src/auth/auth.module';
import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { DroneVideo } from 'src/database/models/drone-video.model';
import { DroneVideoSettings } from 'src/database/models/drone-video-settings.model';
import { Monitor } from 'src/database/models/monitor.model';
import { Detection } from 'src/database/models/detection.model';
import { DroneAnalysisService } from './drone-analysis.service';
import { DroneAnalysisV1Controller, DroneAnalysisV2Controller } from './drone-analysis.controller';

@Module({
  imports: [AuthModule, SequelizeModule.forFeature([DroneVideo, DroneVideoSettings, Monitor, Detection])],
  controllers: [DroneAnalysisV1Controller, DroneAnalysisV2Controller],
  providers: [DroneAnalysisService],
})
export class DroneAnalysisModule {}
