import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { AuthModule } from 'src/auth/auth.module';
import { UserSetting } from 'src/database/models/user-setting.model';
import { UserCompanySetting } from 'src/database/models/user-company-setting.model';
import { UserPreferenceController } from './userpreference.controller';
import { UserPreferenceService } from './userpreference.service';

@Module({
  imports: [AuthModule, SequelizeModule.forFeature([UserSetting, UserCompanySetting])],
  controllers: [UserPreferenceController],
  providers: [UserPreferenceService],
})
export class UserPreferenceModule {}
