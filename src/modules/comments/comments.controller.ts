import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Request,
  UseGuards,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Comment } from 'src/database/models/comment.model';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { RawResponse } from 'src/common/decorators/raw-response.decorator';
import { v4 as uuidv4 } from 'uuid';

@RawResponse()
@UseGuards(UmsAuthGuard)
@Controller('comments')
export class CommentsController {
  constructor(
    @InjectModel(Comment) private readonly commentModel: typeof Comment,
  ) {}

  @Get('detection/:id')
  async getComments(@Param('id') detectionId: string) {
    return this.commentModel.findAll({
      order: [['created_at', 'asc']],
      where: { detection_id: detectionId },
    });
  }

  @Post()
  async createComment(@Request() req, @Body() body: any) {
    const id = uuidv4();
    return this.commentModel.create({
      ...body,
      created_by: req.user?.username || req.user?.sub,
      id,
    });
  }

  @Put(':id')
  async updateComment(@Param('id') id: string, @Body() body: any) {
    return this.commentModel.update(body, { where: { id } });
  }

  @Delete(':id')
  async deleteComment(@Param('id') id: string) {
    return this.commentModel.destroy({ where: { id } });
  }
}
