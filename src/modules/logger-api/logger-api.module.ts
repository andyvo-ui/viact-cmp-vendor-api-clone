import { AuthModule } from 'src/auth/auth.module';
import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { FrontendLog } from 'src/database/models/frontend-log.model';
import { LoggerApiController } from './logger-api.controller';
import { LoggerApiService } from './logger-api.service';

@Module({
  imports: [AuthModule, SequelizeModule.forFeature([FrontendLog])],
  controllers: [LoggerApiController],
  providers: [LoggerApiService],
  exports: [LoggerApiService],
})
export class LoggerApiModule {}
