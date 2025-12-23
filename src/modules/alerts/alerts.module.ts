import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { OtherAlert } from 'src/database/models/other-alert.model';
import { AlertsController } from './controllers/alerts.controller';
import { AlertsService } from './services/alerts.service';
import { AuthModule } from 'src/auth/auth.module';
import { OrganizationsModule } from '../organizations/organizations.module';

/**
 * Module for generic alerts
 * Stores alerts that are not defined as specific alerts of any existing device
 */
@Module({
  imports: [SequelizeModule.forFeature([OtherAlert]), AuthModule, OrganizationsModule],
  controllers: [AlertsController],
  providers: [AlertsService],
  exports: [AlertsService],
})
export class AlertsModule {}
