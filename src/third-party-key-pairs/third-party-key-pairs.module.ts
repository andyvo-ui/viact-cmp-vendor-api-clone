import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { ThirdPartyKeyPairsController } from './third-party-key-pairs.controller';
import { ThirdPartyKeyPairsService } from './third-party-key-pairs.service';
import { User } from '../database/models/user.model';
import { ThirdPartyKeyPair } from '../database/models/third-party-key-pair.model';
import { ThirdPartyGrantedPermission } from '../database/models/third-party-granted-permission.model';

@Module({
  imports: [
    SequelizeModule.forFeature([User, ThirdPartyKeyPair, ThirdPartyGrantedPermission]),
  ],
  controllers: [ThirdPartyKeyPairsController],
  providers: [ThirdPartyKeyPairsService],
  exports: [ThirdPartyKeyPairsService],
})
export class ThirdPartyKeyPairsModule {}


