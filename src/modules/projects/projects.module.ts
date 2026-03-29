import { AuthModule } from 'src/auth/auth.module';
import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Project } from 'src/database/models/project.model';
import { ProjectsController } from './projects.controller';

@Module({
  imports: [AuthModule, SequelizeModule.forFeature([Project])],
  controllers: [ProjectsController],
})
export class ProjectsModule {}
