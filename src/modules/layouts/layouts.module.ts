import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { AuthModule } from 'src/auth/auth.module';
import { Layout } from 'src/database/models/layout.model';
import { Company } from 'src/database/models/company.model';
import { CompanySetting } from 'src/database/models/company-setting.model';
import { LayoutsController } from './layouts.controller';
import { LayoutsService } from './layouts.service';

@Module({
  imports: [AuthModule, SequelizeModule.forFeature([Layout, Company, CompanySetting])],
  controllers: [LayoutsController],
  providers: [LayoutsService],
  exports: [LayoutsService],
})
export class LayoutsModule {}
