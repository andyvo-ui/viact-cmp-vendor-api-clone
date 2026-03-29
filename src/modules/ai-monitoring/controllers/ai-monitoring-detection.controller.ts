import {
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Body,
  Patch,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';
import { RawResponse } from 'src/common/decorators/raw-response.decorator';
import { AiMonitoringAlertsService } from '../services/ai-monitoring-alerts.service';
import { GetDetectionQueryDto } from '../dto/get-detection-query.dto';

/**
 * ECMP-compatible /api/detection routes.
 * Maps ai_monitoring_device_alerts → IDetection shape so ECMP UI needs no URL changes.
 *
 * Field mapping:
 *   alertId     → id
 *   alertTime   → timestamp
 *   alertType   → engine
 *   deviceSn    → monitor_id
 *   alertStatus → approved (0='no', 1/2='yes')
 *   metadata.imageUrl → image_url
 *   videoUrl    → video_url
 */
@RawResponse()
@Controller('detection')
export class AiMonitoringDetectionController {
  constructor(private readonly alertsService: AiMonitoringAlertsService) {}

  @Get('unauthenticated/:id')
  async findPublic(@Param('id') id: string) {
    return this.alertsService.findPublicDetection(id);
  }

  @UseGuards(UmsAuthGuard)
  @Get()
  async findAll(@AuthUser() user: AuthUserType, @Query() query: GetDetectionQueryDto) {
    const company_code = query.company_code ?? user.company_code;
    return this.alertsService.findAllAsDetections(company_code, query);
  }

  @UseGuards(UmsAuthGuard)
  @Get(':id')
  async findOne(@AuthUser() user: AuthUserType, @Param('id') id: string) {
    return this.alertsService.findOneAsDetection(id, user.company_code);
  }

  @UseGuards(UmsAuthGuard)
  @Put(':id')
  async update(
    @AuthUser() user: AuthUserType,
    @Param('id') id: string,
    @Body() body: any,
  ) {
    return this.alertsService.updateDetection(id, user.company_code, body);
  }

  @UseGuards(UmsAuthGuard)
  @Patch('multiple')
  async bulkUpdate(
    @AuthUser() user: AuthUserType,
    @Body() body: { ids: string[]; status: string },
  ) {
    return this.alertsService.bulkUpdateDetections(body.ids, body.status, user.company_code);
  }

  @UseGuards(UmsAuthGuard)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@AuthUser() user: AuthUserType, @Param('id') id: string) {
    await this.alertsService.deleteDetection(id, user.company_code);
  }
}
