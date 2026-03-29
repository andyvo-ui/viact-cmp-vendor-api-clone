import {
  Controller,
  Get,
  Patch,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';
import { RawResponse } from 'src/common/decorators/raw-response.decorator';
import { NotificationSettingsService } from './notification-settings.service';

@Controller('notification-settings')
@UseGuards(UmsAuthGuard)
@RawResponse()
export class NotificationSettingsController {
  constructor(private readonly notificationSettingsService: NotificationSettingsService) {}

  @Get()
  async findAll(@AuthUser() user: AuthUserType) {
    return this.notificationSettingsService.findAllOrBulkCreate(user.siteId);
  }

  @Get(':feature/user-settings')
  async findUserSettings(
    @AuthUser() user: AuthUserType,
    @Param('feature') feature: string,
  ) {
    return this.notificationSettingsService.findUserSettings(user.siteId, feature);
  }

  @Patch(':feature/user-settings/update-many')
  async updateManyUserSettings(
    @AuthUser() user: AuthUserType,
    @Param('feature') feature: string,
    @Body('items')
    items: Array<{
      user_id: string;
      sms?: boolean;
      email?: boolean;
      push?: boolean;
      whatsapp?: boolean;
    }>,
  ) {
    return this.notificationSettingsService.createOrUpdateManyUserSettings(
      user.siteId,
      feature,
      items,
    );
  }

  @Patch(':feature/user-settings/:user_id')
  async updateUserSetting(
    @AuthUser() user: AuthUserType,
    @Param('feature') feature: string,
    @Param('user_id') user_id: string,
    @Body()
    body: {
      sms?: boolean;
      email?: boolean;
      push?: boolean;
      whatsapp?: boolean;
    },
  ) {
    return this.notificationSettingsService.createOrUpdateUserSetting({
      company_code: user.siteId,
      feature,
      user_id,
      ...body,
    });
  }

  @Patch(':feature')
  async updateFeatureSetting(
    @AuthUser() user: AuthUserType,
    @Param('feature') feature: string,
    @Body()
    body: {
      instant_alert?: boolean;
      telegram_alert?: boolean;
      telegram_group_id?: string | null;
    },
  ) {
    return this.notificationSettingsService.createOrUpdate({
      company_code: user.siteId,
      feature,
      ...body,
    });
  }
}
