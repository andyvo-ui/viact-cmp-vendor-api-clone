import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { User } from './models/user.model';
import { ThirdPartyKeyPair } from './models/third-party-key-pair.model';
import { ThirdPartyGrantedPermission } from './models/third-party-granted-permission.model';
import { OAuthAccessToken } from './models/oauth-access-token.model';
import { OAuthRefreshToken } from './models/oauth-refresh-token.model';
import { OAuthAuthorizationCode } from './models/oauth-authorization-code.model';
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
// import { CompaniesUsers } from './models/companies-users.model';
// import { CompanySetting } from './models/company-setting.model';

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
          User,
          ThirdPartyKeyPair,
          ThirdPartyGrantedPermission,
          OAuthAccessToken,
          OAuthRefreshToken,
          OAuthAuthorizationCode,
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
          // CompaniesUsers,
          // CompanySetting,
        ],
        autoLoadModels: configService.get<string>('NODE_ENV') === 'development' ? true : false,
        synchronize: configService.get<boolean>('DB_SYNC', false),
        logging: configService.get<boolean>('DB_LOGGING', false) ? console.log : false,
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
