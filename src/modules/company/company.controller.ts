import {
  Controller,
  Get,
  Put,
  Post,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { Company } from 'src/database/models/company.model';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { RawResponse } from 'src/common/decorators/raw-response.decorator';

// FE (NavBar/NewNavBar) expects raw array/object, NOT { code, msg, data } wrapper
@RawResponse()
@Controller('company')
@UseGuards(UmsAuthGuard)
export class CompanyController {
  constructor(@InjectModel(Company) private readonly companyModel: typeof Company) {}

  @Get()
  async getAll(@Query('orderBy') orderBy?: string, @Query('q') q?: string) {
    const where: any = {};
    if (q) {
      where[Op.or] = [{ name: { [Op.like]: `%${q}%` } }, { siteId: { [Op.like]: `%${q}%` } }];
    }
    const companies = await this.companyModel.findAll({
      where,
      order: orderBy ? [[orderBy, 'ASC']] : [['name', 'ASC']],
    });
    return companies.map((c) => ({ ...c.toJSON(), company_code: c.siteId }));
  }

  @Get(':id')
  async getOne(@Param('id') id: string) {
    const company = await this.companyModel.findOne({
      where: { [Op.or]: [{ id }, { siteId: id }] },
    });
    if (!company) return null;
    return { ...company.toJSON(), company_code: company.siteId };
  }

  @Post()
  async create(@Body() body: any) {
    return this.companyModel.create(body);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() body: any) {
    await this.companyModel.update(body, {
      where: { [Op.or]: [{ id }, { siteId: id }] },
    });
    return this.companyModel.findOne({
      where: { [Op.or]: [{ id }, { siteId: id }] },
    });
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string) {
    await this.companyModel.destroy({
      where: { [Op.or]: [{ id }, { siteId: id }] },
    });
  }
}
