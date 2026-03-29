import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Param,
  Query,
  Body,
  UseGuards,
} from '@nestjs/common';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { RawResponse } from 'src/common/decorators/raw-response.decorator';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';
import { DetectionService } from './detection.service';

@Controller('detection')
@RawResponse()
export class DetectionController {
  constructor(private readonly detectionService: DetectionService) {}

  @Get('unauthenticated/:id')
  async getPublicDetection(@Param('id') id: string) {
    return this.detectionService.findOne(id);
  }

  @UseGuards(UmsAuthGuard)
  @Get('approval-detections')
  async getApprovalDetections(
    @AuthUser() user: AuthUserType,
    @Query('approved') approved?: string,
    @Query('engine') engine?: string,
    @Query('monitor_id') monitorId?: string,
    @Query('period_from') periodFrom?: string,
    @Query('period_to') periodTo?: string,
    @Query('timezone') timezone?: string,
    @Query('search_by') searchBy?: string,
    @Query('search_value') searchValue?: string,
    @Query('limit') limit?: number,
    @Query('page') page?: number,
    @Query('order') order?: string,
    @Query('orderBy') orderBy?: string,
  ) {
    return this.detectionService.getApprovalDetections({
      siteId: user.siteId,
      approved: approved || 'yes,no,rejected,expired',
      engine,
      monitorId,
      periodFrom,
      periodTo,
      timezone: timezone || 'Asia/Hong_Kong',
      searchBy,
      searchValue,
      limit,
      page,
      order,
      orderBy,
    });
  }

  @UseGuards(UmsAuthGuard)
  @Patch('multiple')
  async updateMultiple(@Body() body: { ids: string[]; status?: string; approved?: string }) {
    return this.detectionService.updateMany(body.ids, { status: body.status, approved: body.approved });
  }

  @UseGuards(UmsAuthGuard)
  @Get()
  async findAll(
    @AuthUser() user: AuthUserType,
    @Query('engine') engine?: string,
    @Query('monitor_id') monitorId?: string,
    @Query('machine_id') machineId?: string,
    @Query('period_from') periodFrom?: string,
    @Query('period_to') periodTo?: string,
    @Query('approved') approved?: string,
    @Query('status') status?: string,
    @Query('limit') limit?: number,
    @Query('page') page?: number,
    @Query('order') order?: string,
    @Query('orderBy') orderBy?: string,
    @Query('q') q?: string,
    @Query('timezone') _timezone?: string,
  ) {
    console.log(`user info`, user);
    return this.detectionService.findAll({
      siteId: user.siteId,
      engine,
      monitorId: monitorId || machineId,
      periodFrom,
      periodTo,
      approved,
      status,
      limit,
      page,
      order,
      orderBy,
      q,
    });
  }

  @UseGuards(UmsAuthGuard)
  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.detectionService.findOne(id);
  }

  @UseGuards(UmsAuthGuard)
  @Post(':id/sync')
  async syncVideo(@Param('id') id: string) {
    return this.detectionService.findOne(id);
  }

  @UseGuards(UmsAuthGuard)
  @Put(':id/invalid-comment')
  async updateInvalidComment(@Param('id') id: string, @Body('reason') reason: string) {
    return this.detectionService.update(id, { invalid_reason: reason, invalid_reason_timestamp: new Date() });
  }

  @UseGuards(UmsAuthGuard)
  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() body: { approved?: string; reason?: string; [key: string]: any },
  ) {
    return this.detectionService.update(id, body);
  }

  @UseGuards(UmsAuthGuard)
  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.detectionService.remove(id);
  }
}
