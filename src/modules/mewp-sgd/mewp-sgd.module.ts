import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { MewpAlert } from 'src/database/models/mewp-alert.model';
import { MewpAlertsController } from './controllers/mewp-alerts.controller';
import { MewpAlertsService } from './services/mewp-alerts.service';
import { AuthModule } from 'src/auth/auth.module';
import { OrganizationsModule } from '../organizations/organizations.module';

/**
 * Module for MEWP SGD alert data
 * CIC 24. MEWP SGD
 */
@Module({
  imports: [SequelizeModule.forFeature([MewpAlert]), AuthModule, OrganizationsModule],
  controllers: [MewpAlertsController],
  providers: [MewpAlertsService],
  exports: [MewpAlertsService],
})
export class MewpSgdModule {}


