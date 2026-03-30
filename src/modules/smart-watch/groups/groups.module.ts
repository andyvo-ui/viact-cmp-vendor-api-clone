import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { GroupsController } from './groups.controller';
import { GroupsService } from './groups.service';
import { SmartMonitoringDeviceGroup } from '../../../database/models/smart-monitoring-device-group.model';
import { SmartMonitoringDeviceGroupDevice } from '../../../database/models/smart-monitoring-device-group-device.model';
import { SmartMonitoringDevice } from '../../../database/models/smart-monitoring-device.model';

@Module({
  imports: [
    SequelizeModule.forFeature([
      SmartMonitoringDeviceGroup,
      SmartMonitoringDeviceGroupDevice,
      SmartMonitoringDevice,
    ]),
  ],
  controllers: [GroupsController],
  providers: [GroupsService],
  exports: [GroupsService],
})
export class GroupsModule {}
