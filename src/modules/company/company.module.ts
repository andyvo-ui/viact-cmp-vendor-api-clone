import { AuthModule } from 'src/auth/auth.module';
import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { CompanyController } from './company.controller';
import { Company } from 'src/database/models/company.model';

@Module({
  imports: [AuthModule, SequelizeModule.forFeature([Company])],
  controllers: [CompanyController],
})
export class CompanyModule {}
