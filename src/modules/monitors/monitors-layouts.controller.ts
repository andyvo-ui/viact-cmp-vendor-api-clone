import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';
import { RawResponse } from 'src/common/decorators/raw-response.decorator';
import { MonitorLayoutsService } from './monitor-layouts.service';

@RawResponse()
@Controller('monitors')
@UseGuards(UmsAuthGuard)
export class MonitorsLayoutsController {
  constructor(private readonly monitorLayoutsService: MonitorLayoutsService) {}

  @Get('layouts')
  getLayouts(@AuthUser() user: AuthUserType) {
    return this.monitorLayoutsService.getLayouts(user.company_code);
  }

  @Post('layouts')
  @HttpCode(HttpStatus.CREATED)
  saveLayout(@AuthUser() user: AuthUserType, @Body() body: any) {
    return this.monitorLayoutsService.saveLayout(user.company_code, body);
  }

  @Get('layouts/:id')
  getLayoutById(@Param('id') id: string) {
    return this.monitorLayoutsService.getLayoutById(id);
  }

  @Put('layouts/:id')
  updateLayout(@Param('id') id: string, @Body() body: any) {
    return this.monitorLayoutsService.updateLayout(id, body);
  }

  @Delete('layouts/:id')
  deleteLayout(@Param('id') id: string) {
    return this.monitorLayoutsService.deleteLayout(id);
  }

  @Post('layouts/:id/positions')
  @HttpCode(HttpStatus.CREATED)
  setLayoutPosition(
    @AuthUser() user: AuthUserType,
    @Param('id') layoutId: string,
    @Body() body: { col: number; monitor_id: string | null },
  ) {
    return this.monitorLayoutsService.setLayoutPosition(
      layoutId,
      user.company_code,
      body.col,
      body.monitor_id,
    );
  }

  @Get('layouts-configurations/all')
  getAll() {
    return this.monitorLayoutsService.getLayoutConfigurations();
  }

  @Get('layouts-configurations')
  getByCompany(@AuthUser() user: AuthUserType) {
    return this.monitorLayoutsService.getLayoutConfigurationsByCompany(user.company_code);
  }
}
