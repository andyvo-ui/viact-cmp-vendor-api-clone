import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { MewpAlert } from 'src/database/models/mewp-alert.model';
import { MewpAlertsController } from './controllers/mewp-alerts.controller';
import { MewpInsertWorker } from './controllers/mewp.insert.worker';
import { MewpAlertsService } from './services/mewp-alerts.service';
import { AuthModule } from 'src/auth/auth.module';
import { SitesModule } from '../sites/sites.module';

/**
 * Module for MEWP SGD alert data
 * CIC 24. MEWP SGD
 */
@Module({
  imports: [SequelizeModule.forFeature([MewpAlert]), AuthModule, SitesModule],
  controllers: [MewpAlertsController, MewpInsertWorker],
  providers: [MewpAlertsService],
  exports: [MewpAlertsService],
})
export class MewpSgdModule {}


