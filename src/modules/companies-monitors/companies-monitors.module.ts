import { AuthModule } from 'src/auth/auth.module';
import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { CompaniesMonitorsEngines } from 'src/database/models/companies-monitors-engines.model';
import { Monitor } from 'src/database/models/monitor.model';
import { Engine } from 'src/database/models/engine.model';
import { CompaniesMonitorsService } from './companies-monitors.service';
import { CompaniesMonitorsController } from './companies-monitors.controller';

@Module({
  imports: [AuthModule, SequelizeModule.forFeature([CompaniesMonitorsEngines, Monitor, Engine])],
  controllers: [CompaniesMonitorsController],
  providers: [CompaniesMonitorsService],
})
export class CompaniesMonitorsModule {}
