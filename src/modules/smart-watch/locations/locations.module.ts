import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { LocationsController } from './locations.controller';
import { LocationsService } from './locations.service';
import { SmartMonitoringDeviceLocation } from '../../../database/models/smart-monitoring-device-location.model';

@Module({
  imports: [
    SequelizeModule.forFeature([SmartMonitoringDeviceLocation]),
  ],
  controllers: [LocationsController],
  providers: [LocationsService],
  exports: [LocationsService],
})
export class LocationsModule {}
