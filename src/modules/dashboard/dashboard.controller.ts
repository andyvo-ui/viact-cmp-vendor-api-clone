import { Body, Controller, Get, NotFoundException, Param, Put, Query, UseGuards } from '@nestjs/common';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';
import { RawResponse } from 'src/common/decorators/raw-response.decorator';
import { DashboardService } from './dashboard.service';

@Controller('dashboard')
@UseGuards(UmsAuthGuard)
@RawResponse()
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('alerts-summary')
  async getAlertsSummary(
    @AuthUser() user: AuthUserType,
    @Query('period_from') periodFrom?: string,
    @Query('period_to') periodTo?: string,
  ) {
    return this.dashboardService.getAlertsSummary(user.siteId, periodFrom, periodTo);
  }

  @Get('battery-summary')
  async getBatterySummary(@AuthUser() user: AuthUserType) {
    return this.dashboardService.getBatterySummary(user.siteId);
  }

  @Get('approval-count')
  async getApprovalCount(
    @AuthUser() user: AuthUserType,
    @Query('period_from') periodFrom?: string,
    @Query('period_to') periodTo?: string,
  ) {
    return this.dashboardService.getApprovalCount(user.siteId, periodFrom, periodTo);
  }

  @Get('zoom-config')
  async getZoomConfig(@AuthUser() user: AuthUserType) {
    return this.dashboardService.getZoomConfig(user.sub, user.siteId);
  }

  @Get('notifications')
  async getNotifications(
    @AuthUser() user: AuthUserType,
    @Query('limit') limit?: string,
  ) {
    return this.dashboardService.getNotifications(user.sub, user.siteId, limit ? parseInt(limit, 10) : undefined);
  }

  @Put('mark-read')
  async markRead(@AuthUser() user: AuthUserType) {
    return this.dashboardService.markNotificationsRead(user.sub, user.siteId);
  }

  @Get('snapshot/:id')
  async getSnapshot(@AuthUser() user: AuthUserType, @Param('id') id: string) {
    const result = await this.dashboardService.getMonitorSnapshot(id, user.siteId);
    if (!result) {
      throw new NotFoundException(`Monitor ${id} not found`);
    }
    return result;
  }

  @Get('approval-detections')
  async getApprovalDetections(
    @AuthUser() user: AuthUserType,
    @Query('period_from') period_from?: string,
    @Query('period_to') period_to?: string,
    @Query('timezone') timezone?: string,
    @Query('approved') approved?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('monitorName') monitorName?: string,
    @Query('engineName') engineName?: string,
    @Query('companyName') _companyName?: string,
    @Query('approvedBy') approvedBy?: string,
    @Query('orderBy') orderBy?: string,
    @Query('order') order?: string,
  ) {
    return this.dashboardService.getApprovalDetections({
      siteId: user.siteId,
      period_from,
      period_to,
      timezone,
      approved,
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : 20,
      monitorName,
      engineName,
      approvedBy,
      orderBy,
      order,
    });
  }

  @Put('detection-status/:approved')
  async updateDetectionStatus(
    @AuthUser() user: AuthUserType,
    @Param('approved') approved: string,
    @Body() body: { ids?: string[]; approved_by?: string; reason?: string },
  ) {
    return this.dashboardService.updateDetectionStatus(user.siteId, approved, body);
  }

  @Get('enabled-engines')
  async getEnabledEngines(@AuthUser() user: AuthUserType) {
    return this.dashboardService.getEnabledEngines(user.siteId);
  }

  @Get('enabled-engines-object')
  async getEnabledEnginesObject(@AuthUser() user: AuthUserType) {
    const engines = await this.dashboardService.getEnabledEngines(user.siteId);
    const lookup: Record<string, string> = {};
    engines.forEach((e: any) => { lookup[e.id] = e.name; });
    return lookup;
  }

  @Get('enabled-engines-color-object')
  async getEnabledEnginesColorObject(@AuthUser() user: AuthUserType) {
    const engines = await this.dashboardService.getEnabledEngines(user.siteId);
    const lookup: Record<string, string> = {};
    engines.forEach((e: any) => { lookup[e.id] = e.color; });
    return lookup;
  }

  @Get('heat-map-images')
  async getHeatMapImages(@AuthUser() user: AuthUserType) {
    return this.dashboardService.getHeatMapImages(user.siteId);
  }

  @Get('detections')
  async getDetections(
    @AuthUser() user: AuthUserType,
    @Query('period_from') period_from?: string,
    @Query('period_to') period_to?: string,
    @Query('monitor_id') monitor_id?: string,
    @Query('approved') approved?: string,
    @Query('status') status?: string,
    @Query('engine') engine?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('order') order?: string,
    @Query('order_by') order_by?: string,
  ) {
    return this.dashboardService.getDetections({
      siteId: user.siteId,
      period_from,
      period_to,
      monitor_id,
      approved,
      status,
      engine,
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : 20,
      order,
      order_by,
    });
  }

  @Get('approval-rejection-summary')
  async getApprovalRejectionSummary(
    @AuthUser() user: AuthUserType,
    @Query('period_from') period_from?: string,
    @Query('period_to') period_to?: string,
    @Query('engine') engine?: string,
  ) {
    return this.dashboardService.getApprovalRejectionSummary(user.siteId, period_from, period_to, engine);
  }
}
