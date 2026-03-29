import { AuthModule } from 'src/auth/auth.module';
import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Siteplan } from 'src/database/models/siteplan.model';
import { SiteplansController } from './siteplans.controller';
import { SiteplansService } from './siteplans.service';

@Module({
  imports: [AuthModule, SequelizeModule.forFeature([Siteplan])],
  controllers: [SiteplansController],
  providers: [SiteplansService],
  exports: [SiteplansService],
})
export class SiteplansModule {}
