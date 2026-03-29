import { AuthModule } from 'src/auth/auth.module';
import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { MaintenanceController } from './maintenance.controller';
import { Maintenance } from 'src/database/models/maintenance.model';

@Module({
  imports: [AuthModule, SequelizeModule.forFeature([Maintenance])],
  controllers: [MaintenanceController],
})
export class MaintenanceModule {}
