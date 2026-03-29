import {
  Body, Controller, Get, NotAcceptableException, NotFoundException,
  Param, Post, Put, UseGuards,
} from '@nestjs/common';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { RawResponse } from 'src/common/decorators/raw-response.decorator';
import { CmeService } from './cme.service';

@RawResponse()
@Controller('companies-monitors-engines')
@UseGuards(UmsAuthGuard)
export class CmeController {
  constructor(private readonly cmeService: CmeService) {}

  @Get('infos/:company_code')
  async getCMEInfos(@Param('company_code') company_code: string) {
    const cme = await this.cmeService.findByCompanyCode(company_code);
    return { companies_monitors_engines: cme || {} };
  }

  @Post()
  async create(@Body() body: any) {
    const existing = await this.cmeService.findByCompanyCode(body.company_code);
    if (existing) throw new NotAcceptableException('CME already exists for this company');
    return this.cmeService.create(body);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() body: any) {
    const cme = await this.cmeService.findById(id);
    if (!cme) throw new NotFoundException('CME not found');
    return this.cmeService.update(id, body);
  }
}
