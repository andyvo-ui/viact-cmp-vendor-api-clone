import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD, APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { CacheModule } from '@nestjs/cache-manager';
import { ScheduleModule } from '@nestjs/schedule';
import { DatabaseModule } from './database/database.module';
import { AuthModule } from './auth/auth.module';
import { HealthModule } from './health/health.module';
import { LoggerModule } from './logger/logger.module';
import { OrganizationsModule } from './modules/organizations/organizations.module';
import { SitesModule } from './modules/sites/sites.module';
import { SmartMonitoringDevicesModule } from './modules/smart-monitoring/smart-monitoring-devices.module';
import { AiMonitoringModule } from './modules/ai-monitoring/ai-monitoring.module';
import { TowerCraneModule } from './modules/tower-crane/tower-crane.module';
import { MobilePlantModule } from './modules/mobile-plant/mobile-plant.module';
import { ConfinedSpaceMonitoringModule } from './modules/confined-space-monitoring/confined-space-monitoring.module';
import { LockKeySystemModule } from './modules/lock-key-system/lock-key-system.module';
import { EPermitModule } from './modules/e-permit/e-permit.module';
import { DigitalTrackingModule } from './modules/digital-tracking/digital-tracking.module';
import { VrTrainingModule } from './modules/vr-training/vr-training.module';
import { ScaffoldCouplerMonitoringModule } from './modules/scaffold-coupler-monitoring/scaffold-coupler-monitoring.module';
import { MewpSgdModule } from './modules/mewp-sgd/mewp-sgd.module';
import { AlertsModule } from './modules/alerts/alerts.module';
import { DevicesModule } from './modules/devices/devices.module';
import { MeasurementsModule } from './modules/measurements/measurements.module';
import { SoftwareModule } from './modules/software/software.module';
import { SpVendorModule } from './sp-vendor/sp-vendor.module';
import { MonitorsModule } from './modules/monitors/monitors.module';
import { SiteplansModule } from './modules/siteplans/siteplans.module';
import { GasDevicesModule } from './modules/gas-devices/gas-devices.module';
import { GroupingUnitModule } from './modules/grouping-unit/grouping-unit.module';
import { EnginesModule } from './modules/engines/engines.module';
import { WeatherModule } from './modules/weather/weather.module';
import { MaintenanceModule } from './modules/maintenance/maintenance.module';
import { CompanyModule } from './modules/company/company.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { CommentsModule } from './modules/comments/comments.module';
import { ProjectsModule } from './modules/projects/projects.module';
import { FcmModule } from './modules/fcm/fcm.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { CmeModule } from './modules/companies-monitors-engines/cme.module';
import { StatsModule } from './modules/stats/stats.module';
import { FileUploadModule } from './modules/file-upload/file-upload.module';
import { UserPreferenceModule } from './modules/userpreference/userpreference.module';
import { ForgeModelModule } from './modules/forge-model/forge-model.module';
import { PermitModule } from './modules/permit/permit.module';
import { VideoDetectionModule } from './modules/video-detection/video-detection.module';
import { DetectionModule } from './modules/detection/detection.module';
import { FloorsModule } from './modules/floors/floors.module';
import { ObjectsMappingModule } from './modules/objects-mapping/objects-mapping.module';
import { WorkersModule } from './modules/workers/workers.module';
import { AttendanceRecordModule } from './modules/attendance-record/attendance-record.module';
import { LoggerApiModule } from './modules/logger-api/logger-api.module';
import { DroneAnalysisModule } from './modules/drone-analysis/drone-analysis.module';
import { SensorsModule } from './modules/sensors/sensors.module';
import { SmartGateModule } from './modules/smart-gate/smart-gate.module';
import { SmartEyeGroupsModule } from './modules/smart-eye-groups/smart-eye-groups.module';
import { BoundariesModule } from './modules/boundaries/boundaries.module';
import { LayoutsModule } from './modules/layouts/layouts.module';
import { ReportsModule } from './modules/reports/reports.module';
import { MobileCaptureModule } from './modules/mobile-capture/mobile-capture.module';
import { SmartWatchModule } from './modules/smart-watch/smart-watch.module';
import { AppController } from './app.controller';

import { PayloadSizeGuard } from './common/guards/payload-size.guard';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { ThrottlerExceptionFilter } from './common/guards/throttler-exception.filter';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';
import { RedisConfig } from './config/redis.config';
// import { MessagingModule } from './common/messaging/messaging.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: `.${process.env.NODE_ENV || 'development'}.env`,
    }),
    LoggerModule,
    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => {
        const rateLimitEnabledEnv = configService.get<string>('RATE_LIMIT_ENABLED', 'true');
        const isRateLimitEnabled = rateLimitEnabledEnv !== 'false';
        return [
          {
            ttl: configService.get<number>('RATE_LIMIT_TTL', 1) * 1000, // Convert to milliseconds
            limit: configService.get<number>('RATE_LIMIT_LIMIT', 500),
            skipIf: () => !isRateLimitEnabled,
          },
        ];
      },
      inject: [ConfigService],
    }),
    CacheModule.registerAsync(RedisConfig),
    ScheduleModule.forRoot(),
    DatabaseModule,
    AuthModule,
    OrganizationsModule,
    SitesModule,
    SmartMonitoringDevicesModule,
    AiMonitoringModule,
    TowerCraneModule,
    MobilePlantModule,
    ConfinedSpaceMonitoringModule,
    LockKeySystemModule,
    EPermitModule,
    DigitalTrackingModule,
    VrTrainingModule,
    ScaffoldCouplerMonitoringModule,
    MewpSgdModule,
    AlertsModule,
    DevicesModule,
    MeasurementsModule,
    SoftwareModule,
    // SpVendorModule,
    MonitorsModule,
    SiteplansModule,
    GasDevicesModule,
    GroupingUnitModule,
    EnginesModule,
    WeatherModule,
    MaintenanceModule,
    CompanyModule,
    NotificationsModule,
    CommentsModule,
    ProjectsModule,
    FcmModule,
    DashboardModule,
    CmeModule,
    StatsModule,
    FileUploadModule,
    UserPreferenceModule,
    ForgeModelModule,
    PermitModule,
    VideoDetectionModule,
    DetectionModule,
    FloorsModule,
    ObjectsMappingModule,
    WorkersModule,
    AttendanceRecordModule,
    LoggerApiModule,
    DroneAnalysisModule,
    SensorsModule,
    SmartGateModule,
    SmartEyeGroupsModule,
    BoundariesModule,
    LayoutsModule,
    ReportsModule,
    MobileCaptureModule,
    SmartWatchModule,
    HealthModule,
  ],
  controllers: [AppController],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    {
      provide: APP_GUARD,
      useClass: PayloadSizeGuard,
    },
    {
      provide: APP_FILTER,
      useClass: ThrottlerExceptionFilter,
    },
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: ResponseInterceptor,
    },
  ],
})
export class AppModule {}
