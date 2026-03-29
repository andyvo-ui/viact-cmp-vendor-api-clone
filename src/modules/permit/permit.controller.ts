import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Post, Put, Query, UseGuards } from '@nestjs/common';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';
import { RawResponse } from 'src/common/decorators/raw-response.decorator';
import { PermitService } from './permit.service';

@RawResponse()
@Controller('permit')
@UseGuards(UmsAuthGuard)
export class PermitController {
  constructor(private readonly permitService: PermitService) {}

  @Get('stats/logs/time-series')
  getPermitLogsTimeSeries(
    @AuthUser() _user: AuthUserType,
    @Query('from') _from?: string,
    @Query('to') _to?: string,
    @Query('interval') _interval?: string,
    @Query('type') _type?: string,
  ) {
    return [];
  }

  @Get('stats/status')
  getStatusStats(@AuthUser() user: AuthUserType) {
    return this.permitService.getStatusStats(user.siteId);
  }

  @Get('is_unapproved_permits')
  getIsUnapprovedPermits(@AuthUser() user: AuthUserType) {
    return this.permitService.hasUnapprovedPermits(user.siteId);
  }

  @Get()
  findAll(@AuthUser() user: AuthUserType, @Query() query: any) {
    return this.permitService.findAll(user.siteId, query);
  }

  @Get(':id/pdf')
  getPermitPdf(@Param('id') _id: string) {
    return { url: null };
  }

  @Get(':id/logs')
  getPermitLogs(@Param('id') _id: string) {
    return { rows: [], count: 0 };
  }

  @Get(':id/attachments')
  getPermitAttachments(@Param('id') _id: string) {
    return { rows: [], count: 0 };
  }

  @Get(':id')
  findOne(@AuthUser() user: AuthUserType, @Param('id') id: string) {
    return this.permitService.findById(id, user.siteId);
  }

  @Post()
  create(@AuthUser() user: AuthUserType, @Body() body: any) {
    return this.permitService.create(user.siteId, user.sub, body);
  }

  @Post('draft')
  createDraft(@AuthUser() user: AuthUserType, @Body() body: any) {
    return this.permitService.create(user.siteId, user.sub, { ...body, status: 'draft' });
  }

  @Post(':id/duplicate')
  async duplicatePermit(@AuthUser() user: AuthUserType, @Param('id') id: string) {
    const original = await this.permitService.findById(id, user.siteId);
    if (!original) return null;
    const { id: _id, created_at: _ca, updated_at: _ua, ...data } = (original as any).toJSON ? (original as any).toJSON() : original;
    return this.permitService.create(user.siteId, user.sub, { ...data, status: 'draft', name: `${data.name} (copy)` });
  }

  @Post(':id/comment')
  addComment(@Param('id') _id: string, @Body() _body: any) {
    return { success: true };
  }

  @Post(':id/attachments')
  addAttachment(@Param('id') _id: string, @Body() _body: any) {
    return { success: true };
  }

  @Put(':id')
  update(@AuthUser() user: AuthUserType, @Param('id') id: string, @Body() body: any) {
    return this.permitService.update(id, user.siteId, body);
  }

  @Put(':id/status')
  updateStatus(@AuthUser() user: AuthUserType, @Param('id') id: string, @Body('status') status: string) {
    return this.permitService.updateStatus(id, user.siteId, status);
  }

  @Put(':id/sign')
  sign(@AuthUser() user: AuthUserType, @Param('id') id: string, @Body() body: any) {
    return this.permitService.update(id, user.siteId, { ...body, signed_by: user.sub });
  }

  @Put(':id/accept-state')
  acceptState(@AuthUser() user: AuthUserType, @Param('id') id: string, @Body() body: any) {
    return this.permitService.updateStatus(id, user.siteId, body.status || 'approved');
  }

  @Put(':id/revoke')
  revoke(@AuthUser() user: AuthUserType, @Param('id') id: string) {
    return this.permitService.updateStatus(id, user.siteId, 'revoked');
  }

  @Put(':id/fill-in-form')
  fillInForm(@AuthUser() user: AuthUserType, @Param('id') id: string, @Body() body: any) {
    return this.permitService.update(id, user.siteId, { form_data: body });
  }

  @Put(':id/publish')
  publish(@AuthUser() user: AuthUserType, @Param('id') id: string) {
    return this.permitService.updateStatus(id, user.siteId, 'published');
  }

  @Put(':id/zones')
  updateZones(@AuthUser() user: AuthUserType, @Param('id') id: string, @Body() body: any) {
    return this.permitService.update(id, user.siteId, { zones: body });
  }

  @Put(':id/assign')
  assignUsers(@AuthUser() user: AuthUserType, @Param('id') id: string, @Body() body: any) {
    return this.permitService.update(id, user.siteId, { assignees: body.assignees || body });
  }

  @Put(':id/users/set-order')
  setUserOrder(@AuthUser() user: AuthUserType, @Param('id') id: string, @Body() body: any) {
    return this.permitService.update(id, user.siteId, { assignees: body.assignees || body });
  }

  @Delete(':id/assign/:user_id')
  removeAssignee(@AuthUser() user: AuthUserType, @Param('id') id: string, @Param('user_id') _userId: string) {
    return { success: true };
  }

  @Delete(':id/attachments/:log_id')
  deleteAttachment(@Param('id') _id: string, @Param('log_id') _logId: string) {
    return { success: true };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@AuthUser() user: AuthUserType, @Param('id') id: string) {
    await this.permitService.delete(id, user.siteId);
  }
}
