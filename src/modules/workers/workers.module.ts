import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { AuthModule } from 'src/auth/auth.module';
import { Worker } from 'src/database/models/worker.model';
import { WorkersController } from './workers.controller';
import { WorkersService } from './workers.service';

@Module({
  imports: [AuthModule, SequelizeModule.forFeature([Worker])],
  controllers: [WorkersController],
  providers: [WorkersService],
})
export class WorkersModule {}
