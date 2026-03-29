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
  Query,
  UseGuards,
} from '@nestjs/common';
import { MonitorsService } from './monitors.service';
import { AiMonitoringDevicesService } from 'src/modules/ai-monitoring/services/ai-monitoring-devices.service';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';
import { RawResponse } from 'src/common/decorators/raw-response.decorator';
import { QueryMonitorsDto } from './dto/query-monitors.dto';

@RawResponse()
@Controller('monitor')
export class MonitorsController {
  constructor(
    private readonly monitorsService: MonitorsService,
    private readonly aiMonitoringDevicesService: AiMonitoringDevicesService,
  ) {}

  @UseGuards(UmsAuthGuard)
  @Get()
  async findAll(@AuthUser() user: AuthUserType, @Query() query: QueryMonitorsDto) {
    const company_code = query.company_code ?? user.company_code;
    return this.aiMonitoringDevicesService.findAllAsMonitors(company_code, query);
  }

  @Get('public/:id/zones')
  async getPublicZones(@Param('id') id: string) {
    return this.aiMonitoringDevicesService.getPublicZones(id);
  }

  @UseGuards(UmsAuthGuard)
  @Get(':id')
  async findOne(@AuthUser() user: AuthUserType, @Param('id') id: string) {
    return this.aiMonitoringDevicesService.findOneAsMonitor(id, user.company_code);
  }

  @UseGuards(UmsAuthGuard)
  @Post()
  async create(@AuthUser() user: AuthUserType, @Body() body: any) {
    return this.monitorsService.create(user.company_code, body);
  }

  @UseGuards(UmsAuthGuard)
  @Put(':id')
  async update(
    @AuthUser() user: AuthUserType,
    @Param('id') id: string,
    @Body() body: any,
  ) {
    return this.aiMonitoringDevicesService.updateMonitor(id, user.company_code, body);
  }

  @UseGuards(UmsAuthGuard)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@AuthUser() user: AuthUserType, @Param('id') id: string) {
    await this.monitorsService.remove(id, user.company_code);
  }

  @UseGuards(UmsAuthGuard)
  @Put('v1/upload')
  async uploadFile() {
    return { success: false, message: 'File upload not supported in this deployment' };
  }
}
