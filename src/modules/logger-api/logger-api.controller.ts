import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';
import { RawResponse } from 'src/common/decorators/raw-response.decorator';
import { LoggerApiService } from './logger-api.service';
import { CreateLogDto } from './dto/create-log.dto';
import { QueryLogDto } from './dto/query-log.dto';

/**
 * Exposes the front-end audit-log API that was previously served by ECMP at
 * POST /api/logger and GET /api/logger.
 *
 * The controller path is `logger` – the global `api/` prefix is added by the
 * NestJS bootstrap configuration, so the full public paths become:
 *   GET  /api/logger
 *   POST /api/logger
 */
@ApiTags('Logger')
@ApiBearerAuth()
@RawResponse()
@UseGuards(UmsAuthGuard)
@Controller('logger')
export class LoggerApiController {
  constructor(private readonly loggerApiService: LoggerApiService) {}

  /**
   * Retrieve audit logs for the authenticated user's site.
   * Returns rows + column definitions + table options for material-table.
   */
  @Get()
  @ApiOperation({
    summary: 'Get front-end audit logs',
    description:
      'Returns paginated log rows, column definitions, and table options for the ' +
      'LogTable component. Filterable by log type and date range.',
  })
  async findAll(
    @AuthUser() user: AuthUserType,
    @Query() query: QueryLogDto,
  ) {
    return this.loggerApiService.findAll(user.siteId, query);
  }

  /**
   * Record a new front-end audit log entry.
   */
  @Post()
  @ApiOperation({
    summary: 'Create a front-end audit log entry',
    description:
      'Records a user action such as editing a comment, changing an alert status, ' +
      'or modifying a detection zone. The siteId is taken from the authenticated user.',
  })
  async create(
    @AuthUser() user: AuthUserType,
    @Body() dto: CreateLogDto,
  ) {
    return this.loggerApiService.create(user.siteId, user.username, dto);
  }
}
