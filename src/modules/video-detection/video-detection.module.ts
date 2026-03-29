import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { AuthModule } from 'src/auth/auth.module';
import { MonitorVideo } from 'src/database/models/monitor-video.model';
import { Monitor } from 'src/database/models/monitor.model';
import { Detection } from 'src/database/models/detection.model';
import { VideoDetectionSettings } from 'src/database/models/video-detection-settings.model';
import { VideoDetectionController } from './video-detection.controller';
import { VideoDetectionService } from './video-detection.service';

@Module({
  imports: [AuthModule, SequelizeModule.forFeature([MonitorVideo, Monitor, Detection, VideoDetectionSettings])],
  controllers: [VideoDetectionController],
  providers: [VideoDetectionService],
})
export class VideoDetectionModule {}
