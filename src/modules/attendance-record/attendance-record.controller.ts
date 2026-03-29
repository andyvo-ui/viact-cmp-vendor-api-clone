import { Body, Controller, Delete, Get, Post, Put, Query, UseGuards } from '@nestjs/common';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';
import { RawResponse } from 'src/common/decorators/raw-response.decorator';
import { AttendanceRecordService } from './attendance-record.service';

@RawResponse()
@Controller('attendance-record')
@UseGuards(UmsAuthGuard)
export class AttendanceRecordController {
  constructor(private readonly service: AttendanceRecordService) {}

  @Get()
  findAll(@AuthUser() user: AuthUserType, @Query() query: any) {
    return this.service.findAll(user.siteId, query);
  }

  @Post()
  create(@AuthUser() user: AuthUserType, @Body() body: any) {
    return this.service.create(user.siteId, body);
  }

  @Put()
  update(@AuthUser() user: AuthUserType, @Query('id') id: string, @Body() body: any) {
    return this.service.update(id, user.siteId, body);
  }

  @Delete()
  remove(@AuthUser() user: AuthUserType, @Query('id') id: string) {
    return this.service.remove(id, user.siteId);
  }
}
