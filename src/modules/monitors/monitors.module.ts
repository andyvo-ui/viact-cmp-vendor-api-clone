import { AuthModule } from 'src/auth/auth.module';
import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { MonitorsController } from './monitors.controller';
import { MonitorsService } from './monitors.service';
import { Monitor } from '../../database/models/monitor.model';
import { MonitorLayout } from '../../database/models/monitor-layout.model';
import { MonitorLayoutConfiguration } from '../../database/models/monitor-layout-configuration.model';
import { MonitorLayoutPosition } from '../../database/models/monitor-layout-position.model';
import { MonitorLayoutsService } from './monitor-layouts.service';
import { MonitorsLayoutsController } from './monitors-layouts.controller';
import { AiMonitoringModule } from '../ai-monitoring/ai-monitoring.module';

@Module({
  imports: [AuthModule, AiMonitoringModule, SequelizeModule.forFeature([Monitor, MonitorLayout, MonitorLayoutConfiguration, MonitorLayoutPosition])],
  controllers: [MonitorsController, MonitorsLayoutsController],
  providers: [MonitorsService, MonitorLayoutsService],
  exports: [MonitorsService],
})
export class MonitorsModule {}
