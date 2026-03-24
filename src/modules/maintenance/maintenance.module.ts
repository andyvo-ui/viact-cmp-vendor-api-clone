import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { MaintenanceController } from './maintenance.controller';
import { Maintenance } from 'src/database/models/maintenance.model';

@Module({
  imports: [SequelizeModule.forFeature([Maintenance])],
  controllers: [MaintenanceController],
})
export class MaintenanceModule {}
