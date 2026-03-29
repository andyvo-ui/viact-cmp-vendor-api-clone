import { AuthModule } from 'src/auth/auth.module';
import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { NotificationSetting } from 'src/database/models/notification-setting.model';
import { UserNotificationSetting } from 'src/database/models/user-notification-setting.model';
import { NotificationSettingsService } from './notification-settings.service';
import { NotificationSettingsController } from './notification-settings.controller';

@Module({
  imports: [AuthModule, SequelizeModule.forFeature([NotificationSetting, UserNotificationSetting])],
  controllers: [NotificationSettingsController],
  providers: [NotificationSettingsService],
})
export class NotificationSettingsModule {}
