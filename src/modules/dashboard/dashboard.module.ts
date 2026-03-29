import { AuthModule } from 'src/auth/auth.module';
import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Detection } from 'src/database/models/detection.model';
import { Monitor } from 'src/database/models/monitor.model';
import { UserNotification } from 'src/database/models/user-notification.model';
import { Company } from 'src/database/models/company.model';
import { Engine } from 'src/database/models/engine.model';
import { UserSetting } from 'src/database/models/user-setting.model';
import { DashboardService } from './dashboard.service';
import { DashboardController } from './dashboard.controller';

@Module({
  imports: [AuthModule, SequelizeModule.forFeature([Detection, Monitor, UserNotification, Company, Engine, UserSetting])],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
