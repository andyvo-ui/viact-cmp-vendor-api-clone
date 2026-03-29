import { Body, Controller, Delete, Get, Param, Post, Put, Query, UseGuards } from '@nestjs/common';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';
import { RawResponse } from 'src/common/decorators/raw-response.decorator';

@Controller('v1/smart-gate')
@UseGuards(UmsAuthGuard)
@RawResponse()
export class SmartGateController {
  @Get('stats')
  getStats(@AuthUser() _user: AuthUserType, @Query() _query: any) {
    return { total: 0, active: 0, inactive: 0 };
  }

  @Get('hourly-stats')
  getHourlyStats(@AuthUser() _user: AuthUserType, @Query() _query: any) {
    return [];
  }

  @Get('event-logs')
  getEventLogs(@AuthUser() _user: AuthUserType, @Query() _query: any) {
    return { rows: [], count: 0 };
  }

  @Get('event-logs/:id')
  getEventLog(@Param('id') _id: string) {
    return null;
  }

  @Get('devices')
  getDevices(@AuthUser() _user: AuthUserType, @Query() _query: any) {
    return { rows: [], count: 0 };
  }

  @Get('devices/:id')
  getDevice(@Param('id') _id: string) {
    return null;
  }

  @Post('devices')
  createDevice(@AuthUser() _user: AuthUserType, @Body() _body: any) {
    return {};
  }

  @Put('devices/:id')
  updateDevice(@Param('id') _id: string, @Body() _body: any) {
    return [1];
  }

  @Delete('devices/:id')
  deleteDevice(@Param('id') _id: string) {
    return { deleted: true };
  }
}
