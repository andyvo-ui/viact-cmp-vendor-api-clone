import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  BadRequestException,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';
import { RawResponse } from 'src/common/decorators/raw-response.decorator';
import { IncidentLogsService } from './services/incident-logs.service';
import { IncidentLogsSafetyTargetService } from './services/incident-logs-safety-target.service';
import { CreateIncidentLogDto } from './dto/create-incident-log.dto';
import { UpdateIncidentLogDto } from './dto/update-incident-log.dto';
import { AddIncidentLogAttachmentDto } from './dto/add-incident-log-attachment.dto';
import { GetIncidentLogsDto } from './dto/get-incident-logs.dto';
import { UpdateSafetyTargetsDto } from './dto/update-safety-targets.dto';

@ApiTags('Incident Logs')
@Controller('incident-logs')
@UseGuards(UmsAuthGuard)
@RawResponse()
export class IncidentLogsController {
  constructor(
    private readonly incidentLogsService: IncidentLogsService,
    private readonly incidentLogsSafetyTargetService: IncidentLogsSafetyTargetService,
  ) {}

  @ApiOperation({ summary: 'Create a new incident log' })
  @Post()
  async createIncidentLog(
    @Body() createIncidentLogDto: CreateIncidentLogDto,
    @AuthUser() user: AuthUserType,
  ) {
    const siteId = user.siteId;
    const created_by = user.sub;

    return this.incidentLogsService.createIncidentLog(
      createIncidentLogDto,
      siteId,
      created_by,
    );
  }

  @ApiOperation({ summary: 'Get all incident logs' })
  @Get()
  async getIncidentLogs(
    @Query() getIncidentLogsDto: GetIncidentLogsDto,
    @AuthUser() user: AuthUserType,
  ) {
    return this.incidentLogsService.getIncidentLogs(
      +getIncidentLogsDto.page || 1,
      +getIncidentLogsDto.limit || 10,
      {
        keyword: getIncidentLogsDto.keyword,
        type: getIncidentLogsDto.type,
        severity: getIncidentLogsDto.severity,
        sort_by: getIncidentLogsDto.sort_by,
        sort_type: getIncidentLogsDto.sort_type,
        siteId: user.siteId,
      },
    );
  }

  @ApiOperation({ summary: 'Get safety targets' })
  @Get('safety-targets')
  async getSafetyTargets(@AuthUser() user: AuthUserType) {
    return this.incidentLogsSafetyTargetService.getSafetyTargets(user.siteId);
  }

  @ApiOperation({ summary: 'Get statistic latest 30 days group by type' })
  @Get('statistic/latest-30-days-group-by-type')
  async getStatisticLatest30DaysGroupByType(@AuthUser() user: AuthUserType) {
    return this.incidentLogsService.getStatisticLatest30DaysGroupByType(
      user.siteId,
    );
  }

  @ApiOperation({ summary: 'Get statistic group by date and type' })
  @Get('statistic/group-by-date-and-type')
  async getStatisticGroupByDateAndType(
    @AuthUser() user: AuthUserType,
    @Query('from') from: string,
    @Query('to') to: string,
    @Query('timezone') timezone: string = 'Asia/Hong_Kong',
  ) {
    if (!from || !to) {
      throw new BadRequestException('From and to are required');
    }
    return this.incidentLogsService.getStatisticGroupByDateAndType(
      user.siteId,
      new Date(from),
      new Date(to),
      timezone,
    );
  }

  @ApiOperation({ summary: 'Get an incident log by id' })
  @Get(':id')
  async getIncidentLog(
    @Param('id') id: string,
    @AuthUser() user: AuthUserType,
  ) {
    return this.incidentLogsService.getIncidentLog(id, user.siteId);
  }

  @ApiOperation({ summary: 'Update safety targets' })
  @Put('safety-targets')
  async updateSafetyTargets(
    @Body() updateSafetyTargetsDto: UpdateSafetyTargetsDto,
    @AuthUser() user: AuthUserType,
  ) {
    return this.incidentLogsSafetyTargetService.updateSafetyTargets(
      user.siteId,
      updateSafetyTargetsDto.data,
    );
  }

  @ApiOperation({ summary: 'Update an incident log' })
  @Put(':id')
  async updateIncidentLog(
    @Param('id') id: string,
    @Body() updateIncidentLogDto: UpdateIncidentLogDto,
    @AuthUser() user: AuthUserType,
  ) {
    return this.incidentLogsService.updateIncidentLog(
      id,
      updateIncidentLogDto,
      user.siteId,
    );
  }

  @ApiOperation({ summary: 'Delete an incident log' })
  @Delete(':id')
  async deleteIncidentLog(
    @Param('id') id: string,
    @AuthUser() user: AuthUserType,
  ) {
    return this.incidentLogsService.deleteIncidentLog(id, user.siteId);
  }

  @ApiOperation({ summary: 'Add an attachment to an incident log' })
  @Post(':id/attachments')
  async addIncidentLogAttachment(
    @Param('id') id: string,
    @Body() addIncidentLogAttachmentDto: AddIncidentLogAttachmentDto,
    @AuthUser() user: AuthUserType,
  ) {
    return this.incidentLogsService.addIncidentLogAttachment(
      id,
      addIncidentLogAttachmentDto,
      user.sub,
      user.siteId,
    );
  }

  @ApiOperation({ summary: 'Remove an attachment from an incident log' })
  @Delete(':id/attachments/:attachment_id')
  async removeIncidentLogAttachment(
    @Param('id') id: string,
    @Param('attachment_id') attachment_id: string,
    @AuthUser() user: AuthUserType,
  ) {
    return this.incidentLogsService.removeIncidentLogAttachment(
      id,
      attachment_id,
      user.siteId,
    );
  }

  @ApiOperation({ summary: 'Add a user to an incident log' })
  @Post(':id/users/:user_id')
  async addIncidentLogUser(
    @Param('id') incident_log_id: string,
    @Param('user_id') user_id: string,
  ) {
    return this.incidentLogsService.involveUser(incident_log_id, user_id);
  }

  @ApiOperation({ summary: 'Remove a user from an incident log' })
  @Delete(':id/users/:user_id')
  async removeIncidentLogUser(
    @Param('id') incident_log_id: string,
    @Param('user_id') user_id: string,
    @AuthUser() user: AuthUserType,
  ) {
    const incidentLog = await this.incidentLogsService.getIncidentLog(
      incident_log_id,
      user.siteId,
    );
    if (!incidentLog) {
      throw new BadRequestException('Incident log not found');
    }
    return this.incidentLogsService.removeInvolveUser(incident_log_id, user_id);
  }
}
