import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { ThirdPartyKeyPairsController } from './third-party-key-pairs.controller';
import { ThirdPartyKeyPairsService } from './third-party-key-pairs.service';
import { User } from 'src/database/models/user.model';
import { ThirdPartyKeyPair } from 'src/database/models/third-party-key-pair.model';
import { ThirdPartyGrantedPermission } from 'src/database/models/third-party-granted-permission.model';

@Module({
  imports: [
    SequelizeModule.forFeature([User, ThirdPartyKeyPair, ThirdPartyGrantedPermission]),
  ],
  controllers: [ThirdPartyKeyPairsController],
  providers: [ThirdPartyKeyPairsService],
  exports: [ThirdPartyKeyPairsService],
})
export class ThirdPartyKeyPairsModule {}


