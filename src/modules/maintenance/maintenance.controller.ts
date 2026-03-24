import {
  Controller,
  Get,
  Post,
  Put,
  NotFoundException,
  Body,
  UseGuards,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Maintenance } from 'src/database/models/maintenance.model';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';
import { RawResponse } from 'src/common/decorators/raw-response.decorator';

@Controller('maintenance')
@UseGuards(UmsAuthGuard)
export class MaintenanceController {
  constructor(
    @InjectModel(Maintenance)
    private readonly maintenanceModel: typeof Maintenance,
  ) {}

  // FE expects raw array: this.maintenancePages = (await this.get('/api/maintenance'))?.data
  @Get()
  @RawResponse()
  async getAllActive() {
    return this.maintenanceModel.findAll({
      where: { active: true },
    });
  }

  @Post()
  async create(
    @AuthUser() user: AuthUserType,
    @Body() body: { page_url: string },
  ) {
    const existing = await this.maintenanceModel.findOne({
      where: { page_url: body.page_url, active: true },
    });
    if (existing) {
      return { code: 10000, msg: 'success', data: existing };
    }
    const data = await this.maintenanceModel.create({
      page_url: body.page_url,
      start_time: new Date(),
      created_by: user?.username,
      updated_by: user?.username,
    } as any);
    return { code: 10000, msg: 'success', data };
  }

  @Put('inactive')
  async deactivate(
    @AuthUser() user: AuthUserType,
    @Body() body: { page_url: string },
  ) {
    const maintenance = await this.maintenanceModel.findOne({
      where: { page_url: body.page_url, active: true },
    });
    if (!maintenance) {
      throw new NotFoundException(
        `Maintenance page with url '${body.page_url}' not found`,
      );
    }
    await this.maintenanceModel.update(
      { active: false, end_time: new Date(), updated_by: user?.username },
      { where: { id: maintenance.id } },
    );
    return { code: 10000, msg: 'success', data: true };
  }
}
