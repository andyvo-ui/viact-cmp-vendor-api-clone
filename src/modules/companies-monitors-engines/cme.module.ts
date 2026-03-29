import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { AuthModule } from 'src/auth/auth.module';
import { CompaniesMonitorsEngines } from 'src/database/models/companies-monitors-engines.model';
import { CmeController } from './cme.controller';
import { CmeService } from './cme.service';

@Module({
  imports: [
    AuthModule,
    SequelizeModule.forFeature([CompaniesMonitorsEngines]),
  ],
  controllers: [CmeController],
  providers: [CmeService],
  exports: [CmeService],
})
export class CmeModule {}
