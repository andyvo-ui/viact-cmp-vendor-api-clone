import { AuthModule } from 'src/auth/auth.module';
import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Detection } from 'src/database/models/detection.model';
import { Monitor } from 'src/database/models/monitor.model';
import { DetectionService } from './detection.service';
import { DetectionController } from './detection.controller';

@Module({
  imports: [AuthModule, SequelizeModule.forFeature([Detection, Monitor])],
  controllers: [DetectionController],
  providers: [DetectionService],
})
export class DetectionModule {}
