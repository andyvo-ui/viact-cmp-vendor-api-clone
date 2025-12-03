import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { User } from '../database/models/user.model';
import { Organization } from '../database/models/organization.model';
import { ThirdPartyKeyPair } from '../database/models/third-party-key-pair.model';
import { ThirdPartyGrantedPermission } from '../database/models/third-party-granted-permission.model';

@Module({
  imports: [
    SequelizeModule.forFeature([
      User,
      Organization,
      ThirdPartyKeyPair,
      ThirdPartyGrantedPermission,
    ]),
  ],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}


