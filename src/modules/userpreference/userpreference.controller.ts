import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';
import { RawResponse } from 'src/common/decorators/raw-response.decorator';
import { UserPreferenceService } from './userpreference.service';

@RawResponse()
@Controller('userpreference')
@UseGuards(UmsAuthGuard)
export class UserPreferenceController {
  constructor(private readonly service: UserPreferenceService) {}

  @Get()
  getHomeCard(@AuthUser() user: AuthUserType) {
    return this.service.getHomeCard(user.sub);
  }

  @Post()
  upsertHomeCard(@AuthUser() user: AuthUserType, @Body() body: any) {
    return this.service.upsertHomeCard(user.sub, body);
  }

  @Get('settings')
  getSettings(
    @AuthUser() user: AuthUserType,
    @Query('scope') scope?: string,
    @Query('type') type?: string,
  ) {
    return this.service.getSettings(user.sub, scope, type);
  }

  @Post('settings/:scope/:type')
  upsertSetting(
    @AuthUser() user: AuthUserType,
    @Param('scope') scope: string,
    @Param('type') type: string,
    @Body() body: any,
  ) {
    return this.service.upsertSetting(user.sub, scope, type, body);
  }

  @Get('company-settings')
  getCompanySettings(
    @AuthUser() user: AuthUserType,
    @Query('scope') scope?: string,
    @Query('type') type?: string,
  ) {
    return this.service.getCompanySettings(user.sub, user.siteId, scope, type);
  }

  @Post('company-settings/:scope/:type')
  upsertCompanySetting(
    @AuthUser() user: AuthUserType,
    @Param('scope') scope: string,
    @Param('type') type: string,
    @Body() body: any,
  ) {
    return this.service.upsertCompanySetting(user.sub, user.siteId, scope, type, body);
  }
}
