import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { AuthModule } from 'src/auth/auth.module';
import { ForgeModel } from 'src/database/models/forge-model.model';
import { ForgeModelController } from './forge-model.controller';
import { ForgeModelService } from './forge-model.service';

@Module({
  imports: [AuthModule, SequelizeModule.forFeature([ForgeModel])],
  controllers: [ForgeModelController],
  providers: [ForgeModelService],
})
export class ForgeModelModule {}
