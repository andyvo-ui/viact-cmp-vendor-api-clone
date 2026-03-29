import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { GasDevice } from 'src/database/models/gas-device.model';
import { AuthModule } from 'src/auth/auth.module';
import { GasDevicesController } from './gas-devices.controller';
import { GasDevicesService } from './gas-devices.service';

@Module({
  imports: [
    SequelizeModule.forFeature([GasDevice]),
    AuthModule,
  ],
  controllers: [GasDevicesController],
  providers: [GasDevicesService],
  exports: [GasDevicesService],
})
export class GasDevicesModule {}
