import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { OrganizationsController } from './organizations.controller';
import { OrganizationsService } from './organizations.service';
import { Organization } from 'src/database/models/organization.model';
import { AuthModule } from 'src/auth/auth.module';

/**
 * Module for managing hierarchical organization/site data
 */
@Module({
  imports: [
    SequelizeModule.forFeature([Organization]),
    AuthModule,
  ],
  controllers: [OrganizationsController],
  providers: [OrganizationsService],
  exports: [OrganizationsService],
})
export class OrganizationsModule {}

