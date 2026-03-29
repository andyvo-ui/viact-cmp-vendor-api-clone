import { AuthModule } from 'src/auth/auth.module';
import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { FcmDeviceToken } from 'src/database/models/fcm-device-token.model';
import { FcmController } from './fcm.controller';

@Module({
  imports: [AuthModule, SequelizeModule.forFeature([FcmDeviceToken])],
  controllers: [FcmController],
})
export class FcmModule {}
