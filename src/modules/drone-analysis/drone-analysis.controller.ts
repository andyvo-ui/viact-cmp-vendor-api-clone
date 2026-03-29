import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';
import { RawResponse } from 'src/common/decorators/raw-response.decorator';
import { DroneAnalysisService } from './drone-analysis.service';

@Controller('v1/drone-analysis')
@UseGuards(UmsAuthGuard)
@RawResponse()
export class DroneAnalysisV1Controller {
  constructor(private readonly droneAnalysisService: DroneAnalysisService) {}

  @Get('detections')
  async getDetections(@AuthUser() user: AuthUserType, @Query() query: any) {
    return this.droneAnalysisService.getDetections(query, user.siteId);
  }

  @Get('videos/by-monitor-ids')
  async getVideosByMonitorIds(
    @AuthUser() user: AuthUserType,
    @Query('monitor_id') monitor_id: string | string[],
  ) {
    let monitorIdsArray: string[] = [];
    if (typeof monitor_id === 'string') {
      monitorIdsArray = [monitor_id];
    } else if (Array.isArray(monitor_id)) {
      monitorIdsArray = monitor_id;
    }

    if (!monitorIdsArray.length) {
      throw new BadRequestException({ message: 'monitor_id is required' });
    }

    return this.droneAnalysisService.getVideosByMonitorIds(monitorIdsArray, user.siteId);
  }

  @Get('videos')
  async findAllVideos(@AuthUser() user: AuthUserType, @Query() query: any) {
    return this.droneAnalysisService.getMonitorVideos(query, user.siteId);
  }

  @Get('videos/:monitor_id/detections')
  async getVideoDetections(
    @AuthUser() user: AuthUserType,
    @Param('monitor_id') monitorId: string,
    @Query() query: any,
  ) {
    return this.droneAnalysisService.getDetections({ ...query, monitor_id: monitorId }, user.siteId);
  }

  @Get('videos/:monitor_id/similar')
  async getSimilarVideos(@Param('monitor_id') _monitorId: string) {
    return { rows: [], count: 0 };
  }

  @Get('videos/:monitor_id/srt-data')
  async getSrtData(@Param('monitor_id') _monitorId: string) {
    return null;
  }

  @Get('videos/:monitor_id')
  async findOneVideo(@AuthUser() user: AuthUserType, @Param('monitor_id') id: string) {
    const record = await this.droneAnalysisService.getDroneVideoById(id, user.siteId);
    if (!record) throw new NotFoundException('Drone video not found');
    return record;
  }

  @Post('videos')
  async createVideo(@AuthUser() user: AuthUserType, @Body() body: any) {
    const result = await this.droneAnalysisService.createVideoWithMonitor(body, user.siteId);
    return {
      monitor_id: result.droneVideo.monitor_id,
      video_url: result.droneVideo.video_url,
      snapshot_url: result.monitor.snapshot,
      srt_url: result.droneVideo.srt_url,
      video_duration: result.droneVideo.video_duration,
      video_size: result.droneVideo.video_size,
      file_created_at: result.droneVideo.file_created_at,
      status: result.droneVideo.status,
    };
  }

  @Post('videos/status')
  async getVideosStatus(@AuthUser() user: AuthUserType, @Body() body: any) {
    return this.droneAnalysisService.getVideosStatus(body, user.siteId);
  }

  @Post('videos/batch-optimize')
  async batchOptimize() {
    return { success: false, message: 'Drone analysis AI service not configured' };
  }

  @Post('generate-dummy-detections')
  async generateDummyDetections() {
    return { success: false, message: 'Drone analysis AI service not configured' };
  }

  @Post('export')
  async exportDetections() {
    return { url: null };
  }

  @Patch('videos/:monitor_id/webodm-tasks-progress')
  async updateWebodmProgress(
    @AuthUser() user: AuthUserType,
    @Param('monitor_id') monitorId: string,
    @Body() body: any,
  ) {
    const result = await this.droneAnalysisService.updateWebODMTasksProgress(monitorId, user.siteId, body);
    if (!result) throw new BadRequestException({ message: 'Monitor video not found' });
    return {
      monitor_id: result.monitor_id,
      webodm_tasks_progress: result.webodm_tasks_progress,
      updated_at: result.updated_at,
    };
  }

  @Delete('videos/:monitor_id')
  async deleteVideo(@AuthUser() user: AuthUserType, @Param('monitor_id') id: string) {
    const result = await this.droneAnalysisService.deleteByMonitorId(id, user.siteId);
    if (!result) throw new BadRequestException({ message: 'Failed to delete video with monitor' });
    return { success: true };
  }

  @Get('engines')
  async getEngines(@AuthUser() user: AuthUserType) {
    return this.droneAnalysisService.getSelectedEngines(user.siteId);
  }

  @Post('engines')
  async createEngine() {
    return {};
  }

  @Delete('engines/:engineId')
  async deleteEngine(@Param('engineId') _engineId: string) {
    return { success: true };
  }
}

@Controller('v2/drone-analysis')
@UseGuards(UmsAuthGuard)
@RawResponse()
export class DroneAnalysisV2Controller {
  constructor(private readonly droneAnalysisService: DroneAnalysisService) {}

  @Get('videos/:id')
  async findOne(@AuthUser() user: AuthUserType, @Param('id') id: string) {
    const record = await this.droneAnalysisService.getDroneVideoById(id, user.siteId);
    if (!record) throw new NotFoundException('Drone video not found');
    return record;
  }

  @Post('videos/:id')
  async update() {
    return { success: false, message: 'Drone analysis AI service not configured' };
  }
}
