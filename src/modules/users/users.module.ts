import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { User } from 'src/database/models/user.model';
import { Organization } from 'src/database/models/organization.model';
import { ThirdPartyKeyPair } from 'src/database/models/third-party-key-pair.model';
import { ThirdPartyGrantedPermission } from 'src/database/models/third-party-granted-permission.model';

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


