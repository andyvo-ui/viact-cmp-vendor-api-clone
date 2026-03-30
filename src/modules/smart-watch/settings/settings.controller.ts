import { Controller, Get, Post, Put, Body, Query, HttpCode, HttpStatus } from '@nestjs/common';
import { SettingsService } from './settings.service';
import { CreateSettingsDto } from './dto/create-settings.dto';
import { UpdateSettingsDto } from './dto/update-settings.dto';
import { RawResponse } from '../../../common/decorators/raw-response.decorator';

@RawResponse()
@Controller('api/smart-watch/companies/settings')
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  /**
   * GET /api/smart-watch/companies/settings
   * Get alert settings by company code
   */
  @Get()
  async getSettings(@Query('company_code') companyCode: string) {
    return this.settingsService.getSettings(companyCode);
  }

  /**
   * POST /api/smart-watch/companies/settings
   * Create alert settings
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createSettings(@Body() dto: CreateSettingsDto) {
    return this.settingsService.createSettings(dto);
  }

  /**
   * PUT /api/smart-watch/companies/settings
   * Update alert settings (upsert)
   */
  @Put()
  async updateSettings(@Body() dto: UpdateSettingsDto & { company_code: string }) {
    const { company_code, ...updateDto } = dto;
    return this.settingsService.updateSettings(company_code, updateDto);
  }
}
