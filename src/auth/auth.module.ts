import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { SequelizeModule } from '@nestjs/sequelize';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { OAuth2ClientPasswordStrategy } from './strategies/oauth2-client-password.strategy';
import { BearerStrategy } from './strategies/bearer.strategy';
import { ThirdPartyKeyPair } from '../database/models/third-party-key-pair.model';
import { ThirdPartyGrantedPermission } from '../database/models/third-party-granted-permission.model';
import { OAuthAccessToken } from '../database/models/oauth-access-token.model';
import { OAuthRefreshToken } from '../database/models/oauth-refresh-token.model';
import { User } from '../database/models/user.model';
import { OAuthAuthorizationCode } from 'src/database/models/oauth-authorization-code.model';

@Module({
  imports: [
    PassportModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get('JWT_SECRET'),
        signOptions: {
          expiresIn: configService.get('JWT_EXPIRES_IN', 3600),
        },
      }),
      inject: [ConfigService],
    }),
    SequelizeModule.forFeature([
      ThirdPartyKeyPair,
      ThirdPartyGrantedPermission,
      OAuthAccessToken,
      OAuthRefreshToken,
      OAuthAuthorizationCode, 
      User,
    ]),
  ],
  controllers: [AuthController],
  providers: [AuthService, OAuth2ClientPasswordStrategy, BearerStrategy],
  exports: [AuthService],
})
export class AuthModule {}


