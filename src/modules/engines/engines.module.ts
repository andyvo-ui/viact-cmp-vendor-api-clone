import { AuthModule } from 'src/auth/auth.module';
import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Engine } from 'src/database/models/engine.model';
import { Company } from 'src/database/models/company.model';
import { EnginesService } from './engines.service';
import { EnginesController } from './engines.controller';

@Module({
  imports: [AuthModule, SequelizeModule.forFeature([Engine, Company])],
  controllers: [EnginesController],
  providers: [EnginesService],
  exports: [EnginesService],
})
export class EnginesModule {}
