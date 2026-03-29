import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';
import { RawResponse } from 'src/common/decorators/raw-response.decorator';
import { StatsService } from './stats.service';

@RawResponse()
@Controller('stats')
@UseGuards(UmsAuthGuard)
export class StatsController {
  constructor(private readonly statsService: StatsService) {}

  @Get('monitor-status-count')
  getMonitorStatusCount(@AuthUser() user: AuthUserType) {
    return this.statsService.getMonitorStatusCount(user.siteId);
  }

  @Get('iot-connection-status-count')
  getIotConnectionStatusCount(@AuthUser() user: AuthUserType) {
    return this.statsService.getIotConnectionStatusCount(user.siteId);
  }

  @Get('alerts-trend/summary/all')
  getAlertsTrendSummaryAll(
    @AuthUser() user: AuthUserType,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.statsService.getAlertsTrendSummaryAll(user.siteId, from, to);
  }

  @Get('alerts-trend/summary')
  getAlertsTrendSummary(
    @AuthUser() user: AuthUserType,
    @Query('data_source') dataSource?: string,
    @Query('duration') duration?: string,
    @Query('alert_type') alertType?: string,
    @Query('to') to?: string,
  ) {
    return this.statsService.getAlertsTrendSummary(user.siteId, dataSource, duration, alertType, to);
  }

  @Get('all-alerts-trend/summary')
  getAllAlertsTrendSummary(
    @AuthUser() user: AuthUserType,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('timezone') timezone?: string,
  ) {
    return this.statsService.getAlertsTrendSummaryAll(user.siteId, from, to);
  }

  @Get('alert-trends-by-range')
  getAlertTrendsByRange(
    @AuthUser() user: AuthUserType,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('timezone') timezone?: string,
  ) {
    return this.statsService.getAlertTrendsByRange(user.siteId, from, to);
  }

  @Get('alerts-by-lat-lng')
  getAlertsByLatLng(@AuthUser() user: AuthUserType) {
    return [];
  }

  @Get('overview')
  getOverview(
    @AuthUser() user: AuthUserType,
    @Query('timezone') _timezone?: string,
    @Query('period_from') from?: string,
    @Query('period_to') to?: string,
    @Query('group_by') _groupBy?: string,
    @Query('engines') _engines?: string,
    @Query('type') _type?: string,
  ) {
    return this.statsService.getOverview(user.siteId, from, to);
  }

  @Get('alerts')
  getAlerts(
    @AuthUser() user: AuthUserType,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('engines') engines?: string,
  ) {
    return this.statsService.getAlertSummary(user.siteId, from, to, engines?.split(','));
  }

  @Get('camera-alert')
  getCameraAlert(
    @AuthUser() user: AuthUserType,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('engines') engines?: string,
  ) {
    return this.statsService.getCameraAlertDistribution(user.siteId, from, to, engines?.split(','));
  }

  @Get('trends')
  getTrends(
    @AuthUser() user: AuthUserType,
    @Query('group') group?: string,
    @Query('timezone') _timezone?: string,
  ) {
    return this.statsService.getTrends(user.siteId, group);
  }

  @Get('company-alerts')
  getCompanyAlerts(
    @AuthUser() user: AuthUserType,
    @Query('period_from') from?: string,
    @Query('period_to') to?: string,
    @Query('timezone') _timezone?: string,
  ) {
    return this.statsService.getAlertSummary(user.siteId, from, to);
  }

  @Get('engine-alerts')
  getEngineAlerts(
    @AuthUser() user: AuthUserType,
    @Query('period_from') from?: string,
    @Query('period_to') to?: string,
    @Query('timezone') _timezone?: string,
  ) {
    return this.statsService.getEngineAlerts(user.siteId, from, to);
  }

  @Get('sessions')
  getSessions(
    @AuthUser() user: AuthUserType,
    @Query('period_from') _from?: string,
    @Query('period_to') _to?: string,
  ) {
    return { total: 0, data: [] };
  }

  @Get('objects-count')
  getObjectsCount(
    @AuthUser() user: AuthUserType,
    @Query('period_from') from?: string,
    @Query('period_to') to?: string,
    @Query('object') object?: string,
    @Query('timezone') _timezone?: string,
    @Query('interval') _interval?: string,
    @Query('sum') _sum?: string,
    @Query('group_multiday') _multiday?: string,
  ) {
    return this.statsService.getObjectsCount(user.siteId, from, to, object);
  }

  @Get('objects-count-v2')
  getObjectsCountV2(
    @AuthUser() user: AuthUserType,
    @Query('period_from') from?: string,
    @Query('period_to') to?: string,
    @Query('object') object?: string,
    @Query('timezone') _timezone?: string,
  ) {
    return this.statsService.getObjectsCount(user.siteId, from, to, object);
  }

  @Get('alert-distribution-by-camera')
  getAlertDistributionByCamera(
    @AuthUser() user: AuthUserType,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.statsService.getCameraAlertDistribution(user.siteId, from, to);
  }

  @Get('object-counting')
  getObjectCounting(@AuthUser() user: AuthUserType) {
    return { total: 0, data: [] };
  }

  @Get('smart-watch-events')
  getSmartWatchEvents(@AuthUser() user: AuthUserType) {
    return { total: 0, data: [] };
  }

  @Get('smart-watch-activities')
  getSmartWatchActivities(@AuthUser() user: AuthUserType) {
    return { total: 0, data: [] };
  }

  @Get('gas-sensor-events')
  getGasSensorEvents(@AuthUser() user: AuthUserType) {
    return { total: 0, data: [] };
  }

  @Get('telegram-events-stats')
  getTelegramEventsStats(@AuthUser() user: AuthUserType) {
    return { total: 0, data: [] };
  }

  @Get('events/telegram')
  getEventsTelegram(
    @AuthUser() user: AuthUserType,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.statsService.getEventsTelegram(
      user.siteId, from, to,
      page ? parseInt(page) : 1,
      limit ? parseInt(limit) : 20,
    );
  }

  @Get('events/permit/telegram')
  getPermitTelegramEvents(@AuthUser() user: AuthUserType) {
    return this.statsService.getPermitTelegramEvents(user.siteId);
  }

  @Get('events/smart-lock/telegram')
  getSmartLockTelegramEvents(@AuthUser() user: AuthUserType) {
    return this.statsService.getSmartLockTelegramEvents(user.siteId);
  }

  @Get('events/digital-tracking/telegram')
  getDigitalTrackingTelegramEvents(@AuthUser() user: AuthUserType) {
    return { total: 0, data: [] };
  }

  @Get('events/smart-watch/telegram')
  getSmartWatchTelegramEvents(@AuthUser() user: AuthUserType) {
    return { total: 0, data: [] };
  }

  @Get('events/gas-sensor/telegram')
  getGasSensorTelegramEvents(@AuthUser() user: AuthUserType) {
    return { total: 0, data: [] };
  }

  @Get('accession-by-group')
  getAccessionByGroup(@AuthUser() user: AuthUserType) {
    return [];
  }

  @Get('ai-accession-by-group')
  getAiAccessionByGroup(@AuthUser() user: AuthUserType) {
    return [];
  }

  @Get('ai-accession-stack')
  getAiAccessionStack(@AuthUser() user: AuthUserType) {
    return [];
  }

  @Get('dump-truck-counting')
  getDumpTruckCounting(@AuthUser() user: AuthUserType) {
    return { total: 0, data: [] };
  }

  @Get('face-recognition-stats')
  getFaceRecognitionStats(@AuthUser() user: AuthUserType) {
    return { total: 0, data: [] };
  }

  @Get('face-recognitions')
  getFaceRecognitions(@AuthUser() user: AuthUserType) {
    return { total: 0, data: [] };
  }
}
