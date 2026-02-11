import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { SitesController } from './sites.controller';
import { CompaniesCmpController } from './controllers/companies.cmp.controller';
import { SitesService } from './sites.service';
import { Company } from 'src/database/models/company.model';
import { Organization } from 'src/database/models/organization.model';
import { AuthModule } from 'src/auth/auth.module';
import { CompanySetting } from 'src/database/models/company-setting.model';
import { CompaniesUsers } from 'src/database/models/companies-users.model';
import { SiteSpVendorKey } from 'src/database/models/site-sp-vendor-key.model';
import { SiteSpVendorSyncState } from 'src/database/models/site-sp-vendor-sync-state.model';

/**
 * Module for managing sites
 */
@Module({
  imports: [
    SequelizeModule.forFeature([
      Company,
      CompanySetting,
      CompaniesUsers,
      Organization,
      SiteSpVendorKey,
      SiteSpVendorSyncState,
    ]),
    AuthModule,
  ],
  controllers: [SitesController, CompaniesCmpController],
  providers: [SitesService],
  exports: [SitesService],
})
export class SitesModule {}
