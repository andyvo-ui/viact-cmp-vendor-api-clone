import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { AuthModule } from 'src/auth/auth.module';
import { DroneVideo } from 'src/database/models/drone-video.model';
import { Monitor } from 'src/database/models/monitor.model';
import { Boundary } from 'src/database/models/boundary.model';
import { BoundaryAnnotation } from 'src/database/models/boundary-annotation.model';
import { BoundariesController } from './boundaries.controller';
import { BoundariesService } from './boundaries.service';

@Module({
  imports: [AuthModule, SequelizeModule.forFeature([DroneVideo, Monitor, Boundary, BoundaryAnnotation])],
  controllers: [BoundariesController],
  providers: [BoundariesService],
})
export class BoundariesModule {}
