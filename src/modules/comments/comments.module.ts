import { AuthModule } from 'src/auth/auth.module';
import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Comment } from 'src/database/models/comment.model';
import { CommentsController } from './comments.controller';

@Module({
  imports: [AuthModule, SequelizeModule.forFeature([Comment])],
  controllers: [CommentsController],
})
export class CommentsModule {}
