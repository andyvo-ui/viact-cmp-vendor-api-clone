import {
  Controller,
  Get,
  Post,
  Patch,
  Put,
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
import { VideoDetectionService } from './video-detection.service';

@RawResponse()
@Controller('v1/video-detections')
@UseGuards(UmsAuthGuard)
export class VideoDetectionController {
  constructor(private readonly videoDetectionService: VideoDetectionService) {}

  @Get('engines')
  async getEngines(@AuthUser() user: AuthUserType) {
    return this.videoDetectionService.getSelectedEngines(user.siteId);
  }

  @Post('engines')
  async addEngine(@AuthUser() user: AuthUserType, @Body() body: any) {
    return this.videoDetectionService.addEngine(user.siteId, body);
  }

  @Put('engines/:engineId')
  async updateEngineSettings(
    @AuthUser() user: AuthUserType,
    @Param('engineId') engineId: string,
    @Body() body: any,
  ) {
    const result = await this.videoDetectionService.updateEngineSettings(engineId, user.siteId, body);
    if (!result) throw new NotFoundException('Engine not found');
    return result;
  }

  @Delete('engines/:engineId')
  async removeEngine(@AuthUser() user: AuthUserType, @Param('engineId') engineId: string) {
    await this.videoDetectionService.removeEngine(engineId, user.siteId);
    return { message: 'Engine removed' };
  }

  @Post('videos')
  async createVideo(@AuthUser() user: AuthUserType, @Body() body: any) {
    const result = await this.videoDetectionService.createVideoWithMonitor(body, user.siteId);
    return {
      monitor_id: result.monitorVideo.monitor_id,
      video_url: result.monitorVideo.video_url,
      snapshot_url: result.monitor.snapshot,
      srt_url: result.monitorVideo.srt_url,
      video_duration: result.monitorVideo.video_duration,
      video_size: result.monitorVideo.video_size,
      file_created_at: result.monitorVideo.file_created_at,
      status: result.monitorVideo.status,
    };
  }

  @Get('videos')
  async getVideos(@AuthUser() user: AuthUserType, @Query() query: any) {
    return this.videoDetectionService.getMonitorVideos(query, user.siteId);
  }

  @Post('videos/status')
  async getVideosStatus(@AuthUser() user: AuthUserType, @Body() body: any) {
    return this.videoDetectionService.getVideosStatus(body, user.siteId);
  }

  @Get('detections')
  async getDetections(@AuthUser() user: AuthUserType, @Query() query: any) {
    return this.videoDetectionService.getDetections(user.siteId, query);
  }

  @Get('videos/:monitor_id/detections')
  async getMonitorDetections(
    @AuthUser() user: AuthUserType,
    @Param('monitor_id') monitorId: string,
    @Query() query: any,
  ) {
    return this.videoDetectionService.getDetections(user.siteId, query, monitorId);
  }

  @Get('videos/:monitor_id/similar')
  async getSimilarVideos(@Param('monitor_id') _monitorId: string) {
    return { similar_videos: [], dissimilar_videos: [], total: 0, page: 1, limit: 10, total_pages: 0 };
  }

  @Get('videos/:monitor_id/srt-data')
  async getSrtData(@Param('monitor_id') _monitorId: string) {
    return null;
  }

  @Patch('videos/:monitor_id/webodm-tasks-progress')
  async updateWebodmProgress(
    @AuthUser() user: AuthUserType,
    @Param('monitor_id') monitorId: string,
    @Body() body: any,
  ) {
    const result = await this.videoDetectionService.updateWebODMTasksProgress(monitorId, user.siteId, body);
    if (!result) throw new BadRequestException({ message: 'Monitor video not found' });
    return {
      monitor_id: result.monitor_id,
      webodm_tasks_progress: result.webodm_tasks_progress,
      updated_at: result.updated_at,
    };
  }

  @Delete('videos/:monitor_id')
  async deleteVideo(@AuthUser() user: AuthUserType, @Param('monitor_id') id: string) {
    const result = await this.videoDetectionService.deleteByMonitorId(id, user.siteId);
    if (!result) throw new BadRequestException({ message: 'Failed to delete video' });
    return { success: true };
  }

  @Post('generate-dummy-detections')
  async generateDummyDetections() {
    return { success: false, message: 'Video detection AI service not configured' };
  }

  @Post('export')
  async exportDetections() {
    return { url: null };
  }

  @Get(':monitor_id')
  async getVideoById(@AuthUser() user: AuthUserType, @Param('monitor_id') id: string) {
    const record = await this.videoDetectionService.getMonitorVideoById(id, user.siteId);
    if (!record) throw new NotFoundException('Monitor video not found');
    return record;
  }
}
