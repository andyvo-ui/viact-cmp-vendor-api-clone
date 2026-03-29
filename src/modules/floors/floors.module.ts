import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { AuthModule } from 'src/auth/auth.module';
import { Floor } from 'src/database/models/floor.model';
import { FloorsService } from './floors.service';
import { FloorsController } from './floors.controller';

@Module({
  imports: [AuthModule, SequelizeModule.forFeature([Floor])],
  controllers: [FloorsController],
  providers: [FloorsService],
  exports: [FloorsService],
})
export class FloorsModule {}
