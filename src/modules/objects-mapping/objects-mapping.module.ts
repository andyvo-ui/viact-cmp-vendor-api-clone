import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { AuthModule } from 'src/auth/auth.module';
import { ObjectMapping } from 'src/database/models/object-mapping.model';
import { ObjectsMappingService } from './objects-mapping.service';
import { ObjectsMappingController } from './objects-mapping.controller';

@Module({
  imports: [AuthModule, SequelizeModule.forFeature([ObjectMapping])],
  controllers: [ObjectsMappingController],
  providers: [ObjectsMappingService],
  exports: [ObjectsMappingService],
})
export class ObjectsMappingModule {}
