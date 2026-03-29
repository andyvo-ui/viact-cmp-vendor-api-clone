import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';
import { RawResponse } from 'src/common/decorators/raw-response.decorator';
import { ReportsService } from './reports.service';
import { CreateReportDto } from './dto/create-report.dto';
import { UpdateReportDto } from './dto/update-report.dto';

// FE expects raw data, NOT { code, msg, data } wrapper
@RawResponse()
@ApiTags('Reports')
@Controller('reports')
@UseGuards(UmsAuthGuard)
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get()
  @ApiOperation({ summary: 'List all reports for the authenticated tenant' })
  async findAll(
    @AuthUser() user: AuthUserType,
    @Query('domain') domain?: string,
  ) {
    const reports = await this.reportsService.findAll(user.siteId, domain);
    return { success: true, data: { reports } };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single report by ID' })
  async findOne(
    @Param('id') id: string,
    @AuthUser() user: AuthUserType,
  ) {
    const report = await this.reportsService.findOne(id, user.siteId);
    return { success: true, data: report };
  }

  @Post()
  @ApiOperation({ summary: 'Create a new report' })
  async create(
    @Body() createReportDto: CreateReportDto,
    @AuthUser() user: AuthUserType,
  ) {
    const report = await this.reportsService.create(createReportDto, user.sub, user.siteId);
    return { success: true, data: report };
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a report (PUT)' })
  async updatePut(
    @Param('id') id: string,
    @Body() updateReportDto: UpdateReportDto,
    @AuthUser() user: AuthUserType,
  ) {
    const report = await this.reportsService.update(id, updateReportDto, user.sub, user.siteId);
    return { success: true, data: report };
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a report (PATCH)' })
  async updatePatch(
    @Param('id') id: string,
    @Body() updateReportDto: UpdateReportDto,
    @AuthUser() user: AuthUserType,
  ) {
    const report = await this.reportsService.update(id, updateReportDto, user.sub, user.siteId);
    return { success: true, data: report };
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a report' })
  async remove(
    @Param('id') id: string,
    @AuthUser() user: AuthUserType,
  ) {
    await this.reportsService.remove(id, user.siteId);
    return { success: true, message: 'Report deleted successfully' };
  }
}
