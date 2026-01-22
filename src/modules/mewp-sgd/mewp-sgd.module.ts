import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { MewpAlert } from 'src/database/models/mewp-alert.model';
import { MewpDevice } from 'src/database/models/mewp-device.model';
import { MewpAlertsController } from './controllers/mewp-alerts.controller';
import { MewpInsertWorker } from './controllers/mewp.insert.worker';
import { MewpAlertsService } from './services/mewp-alerts.service';
import { MewpDevicesService } from './services/mewp-devices.service';
import { AuthModule } from 'src/auth/auth.module';
import { SitesModule } from '../sites/sites.module';
import { SpVendorModule } from 'src/sp-vendor/sp-vendor.module';
import { MessagingModule } from 'src/common/messaging/messaging.module';
import { MewpPullWorker } from './controllers/mewp.pull.worker';
import { MewpDevicesController } from './controllers/mewp-devices.cmp.controller';
import { MewpAlertsCmpController } from './controllers/mewp-alerts.cmp.controller';

@Module({
  imports: [
    SequelizeModule.forFeature([MewpAlert, MewpDevice]),
    AuthModule,
    SitesModule,
    SpVendorModule,
    MessagingModule,
  ],
  controllers: [MewpAlertsController, MewpAlertsCmpController, MewpDevicesController, MewpInsertWorker, MewpPullWorker],
  providers: [MewpAlertsService, MewpDevicesService],
  exports: [MewpAlertsService, MewpDevicesService],
})
export class MewpSgdModule { }


