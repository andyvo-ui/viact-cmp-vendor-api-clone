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
import { Project } from 'src/database/models/project.model';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { RawResponse } from 'src/common/decorators/raw-response.decorator';
import { v4 as uuidv4 } from 'uuid';

@RawResponse()
@UseGuards(UmsAuthGuard)
@Controller('projects')
export class ProjectsController {
  constructor(
    @InjectModel(Project) private readonly projectModel: typeof Project,
  ) {}

  @Get()
  async findAll(@Request() req) {
    const company_code = req.user?.siteId;
    const rows = await this.projectModel.findAll({
      where: { company_code },
      order: [['created_at', 'DESC']],
    });
    return { rows, count: rows.length };
  }

  @Post()
  async create(@Request() req, @Body() body: any) {
    const company_code = req.user?.siteId;
    const id = uuidv4();
    return this.projectModel.create({ ...body, company_code, id });
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() body: any) {
    await this.projectModel.update(body, { where: { id } });
    return this.projectModel.findByPk(id);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.projectModel.destroy({ where: { id } });
  }
}
