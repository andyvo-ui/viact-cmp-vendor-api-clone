import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { AuthModule } from 'src/auth/auth.module';
import { Monitor } from 'src/database/models/monitor.model';
import { Detection } from 'src/database/models/detection.model';
import { Engine } from 'src/database/models/engine.model';
import { AiMonitoringDeviceAlert } from 'src/database/models/ai-monitoring-alert.model';
import { StatsController } from './stats.controller';
import { StatsService } from './stats.service';

@Module({
  imports: [AuthModule, SequelizeModule.forFeature([Monitor, Detection, Engine, AiMonitoringDeviceAlert])],
  controllers: [StatsController],
  providers: [StatsService],
})
export class StatsModule {}
