import {
  Controller,
  Get,
  Post,
  Put,
  Param,
  Body,
  UseGuards,
  ConflictException,
} from '@nestjs/common';
import { CompaniesMonitorsService } from './companies-monitors.service';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';
import { RawResponse } from 'src/common/decorators/raw-response.decorator';

@RawResponse()
@Controller('companies-monitors-engines')
@UseGuards(UmsAuthGuard)
export class CompaniesMonitorsController {
  constructor(private readonly companiesMonitorsService: CompaniesMonitorsService) {}

  @Get('infos/:company_code')
  async getCMEInfos(
    @AuthUser() user: AuthUserType,
    @Param('company_code') company_code: string,
  ) {
    return this.companiesMonitorsService.getCMEInfos(company_code);
  }

  @Post()
  async createCME(
    @AuthUser() user: AuthUserType,
    @Body() body: { company_code: string; monitor_ids: string[]; engine_names: string[] },
  ) {
    const existing = await this.companiesMonitorsService.findOneCME({
      company_code: body.company_code,
    });
    if (existing) {
      throw new ConflictException(
        `CompaniesMonitorsEngines record already exists for company_code: ${body.company_code}`,
      );
    }
    return this.companiesMonitorsService.createCME(body);
  }

  @Put(':company_id')
  async updateCME(
    @AuthUser() user: AuthUserType,
    @Param('company_id') company_id: string,
    @Body() body: { monitor_ids?: string[]; engine_names?: string[] },
  ) {
    return this.companiesMonitorsService.updateCME(company_id, body);
  }
}
