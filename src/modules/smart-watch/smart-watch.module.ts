import { Module, forwardRef } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { SmartWatchController } from './smart-watch.controller';
import { SmartWatchService } from './smart-watch.service';
import { SmartMonitoringDevice } from '../../database/models/smart-monitoring-device.model';
import { DeviceLatestMeasurement } from '../../database/models/device-latest-measurement.model';
import { SmartMonitoringDeviceAlert } from '../../database/models/smart-monitoring-device-alert.model';
import { SmartMonitoringDeviceMeasurement } from '../../database/models/smart-monitoring-device-measurement.model';
import { SmartMonitoringDeviceGroupDevice } from '../../database/models/smart-monitoring-device-group-device.model';
import { GroupsModule } from './groups/groups.module';
import { LocationsModule } from './locations/locations.module';
import { SettingsModule } from './settings/settings.module';

@Module({
  imports: [
    SequelizeModule.forFeature([
      SmartMonitoringDevice,
      DeviceLatestMeasurement,
      SmartMonitoringDeviceAlert,
      SmartMonitoringDeviceMeasurement,
      SmartMonitoringDeviceGroupDevice,
    ]),
    forwardRef(() => GroupsModule),
    LocationsModule,
    SettingsModule,
  ],
  controllers: [SmartWatchController],
  providers: [SmartWatchService],
  exports: [SmartWatchService],
})
export class SmartWatchModule {}
