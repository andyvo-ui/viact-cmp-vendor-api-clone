import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Organization } from './models/organization.model';
import { SmartMonitoringDevice } from './models/smart-monitoring-device.model';
import { SmartMonitoringDeviceMeasurement } from './models/smart-monitoring-device-measurement.model';
import { SmartMonitoringDeviceAlert } from './models/smart-monitoring-device-alert.model';
import { AiMonitoringDevice } from './models/ai-monitoring-device.model';
import { AiMonitoringDeviceAlert } from './models/ai-monitoring-alert.model';
import { AiMonitoringMeasurement } from './models/ai-monitoring-measurement.model';
import { TowerCraneDevice } from './models/tower-crane-device.model';
import { TowerCraneDeviceAlert } from './models/tower-crane-alert.model';
import { TowerCraneMeasurement } from './models/tower-crane-measurement.model';
import { MobilePlantDevice } from './models/mobile-plant-device.model';
import { MobilePlantDeviceAlert } from './models/mobile-plant-alert.model';
import { MobilePlantMeasurement } from './models/mobile-plant-measurement.model';
import { ConfinedSpaceDevice } from './models/confined-space-device.model';
import { ConfinedSpaceAlert } from './models/confined-space-alert.model';
import { ConfinedSpaceMeasurement } from './models/confined-space-measurement.model';
import { LockKeyDevice } from './models/lock-key-device.model';
import { LockKeyAlert } from './models/lock-key-alert.model';
import { LockKeyMeasurement } from './models/lock-key-measurement.model';
import { EPermit } from './models/e-permit.model';
import { EPermitAlert } from './models/e-permit-alert.model';
import { DigitalTrackingDevice } from './models/digital-tracking-device.model';
import { DigitalTrackingAlert } from './models/digital-tracking-alert.model';
import { VrSafetyTrainingSession } from './models/vr-safety-training-session.model';
import { Company } from './models/company.model';
import { SiteSpVendorKey } from './models/site-sp-vendor-key.model';
import { SiteSpVendorSyncState } from './models/site-sp-vendor-sync-state.model';
import { DeviceLatestMeasurement } from './models/device-latest-measurement.model';
import { UnifiedDevice } from './models/unified-device.model';
import { Monitor } from './models/monitor.model';
import { Engine } from './models/engine.model';
import { Location } from './models/location.model';
import { Maintenance } from './models/maintenance.model';
import { Siteplan } from './models/siteplan.model';
import { GasDevice } from './models/gas-device.model';
import { GroupingLevel } from './models/grouping-level.model';
import { GroupingUnit } from './models/grouping-unit.model';
import { GroupingUnitCompany } from './models/grouping-unit-company.model';
import { UserNotification } from './models/user-notification.model';
import { Comment } from './models/comment.model';
import { Project } from './models/project.model';
import { FcmDeviceToken } from './models/fcm-device-token.model';
import { Layout } from './models/layout.model';
import { CompanySetting } from './models/company-setting.model';
import { Permit } from './models/permit.model';
import { PermitTemplate } from './models/permit-template.model';
import { PermitSignature } from './models/permit-signature.model';
import { PermitCategory } from './models/permit-category.model';
import { PermitUser } from './models/permit-user.model';
import { PermitLog } from './models/permit-log.model';
import { PermitAiSummary } from './models/permit-ai-summary.model';

@Module({
  imports: [
    SequelizeModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        dialect: 'mysql',
        host: configService.get('DB_HOST'),
        port: configService.get<number>('DB_PORT'),
        username: configService.get('DB_USERNAME'),
        password: configService.get('DB_PASSWORD'),
        database: configService.get('DB_DATABASE'),
        models: [
          Organization,
          SmartMonitoringDevice,
          SmartMonitoringDeviceMeasurement,
          SmartMonitoringDeviceAlert,
          AiMonitoringDevice,
          AiMonitoringDeviceAlert,
          AiMonitoringMeasurement,
          TowerCraneDevice,
          TowerCraneDeviceAlert,
          TowerCraneMeasurement,
          MobilePlantDevice,
          MobilePlantDeviceAlert,
          MobilePlantMeasurement,
          ConfinedSpaceDevice,
          ConfinedSpaceAlert,
          ConfinedSpaceMeasurement,
          LockKeyDevice,
          LockKeyAlert,
          LockKeyMeasurement,
          EPermit,
          EPermitAlert,
          DigitalTrackingDevice,
          DigitalTrackingAlert,
          VrSafetyTrainingSession,
          Company,
          SiteSpVendorKey,
          SiteSpVendorSyncState,
          DeviceLatestMeasurement,
          UnifiedDevice,
          Monitor,
          Siteplan,
          GasDevice,
          GroupingLevel,
          GroupingUnit,
          GroupingUnitCompany,
          Engine,
          Location,
          Maintenance,
          UserNotification,
          Comment,
          Project,
          FcmDeviceToken,
          Layout,
          CompanySetting,
          Permit,
          PermitTemplate,
          PermitSignature,
          PermitCategory,
          PermitUser,
          PermitLog,
          PermitAiSummary,
        ],
        autoLoadModels: configService.get<string>('NODE_ENV') === 'development' ? true : false,
        synchronize: configService.get<string>('DB_SYNC') === 'true',
        logging: configService.get<string>('DB_LOGGING') === 'true' ? true : false,
        pool: {
          max: 10,
          min: 0,
          acquire: 30000,
          idle: 10000,
        },
      }),
      inject: [ConfigService],
    }),
  ],
})
export class DatabaseModule {}
