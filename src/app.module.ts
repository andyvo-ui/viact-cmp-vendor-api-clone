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
import { AppController } from './app.controller';
import { GroupingUnitModule } from './modules/grouping-unit/grouping-unit.module';
import { CompanyModule } from './modules/company/company.module';
import { MaintenanceModule } from './modules/maintenance/maintenance.module';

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
    SpVendorModule,
    GroupingUnitModule,
    CompanyModule,
    MaintenanceModule,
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
