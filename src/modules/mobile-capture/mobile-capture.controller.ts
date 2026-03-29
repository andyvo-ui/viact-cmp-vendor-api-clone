import {
  Controller,
  Delete,
  Get,
  Post,
  Patch,
  Param,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';
import { RawResponse } from 'src/common/decorators/raw-response.decorator';
import { MobileCaptureService } from './mobile-capture.service';
import { UpdateNotesDto } from './dto/update-notes.dto';
import { UpdateCoordsDto } from './dto/update-coords.dto';

@Controller('mobile-capture')
@UseGuards(UmsAuthGuard)
@RawResponse()
export class MobileCaptureController {
  constructor(private readonly mobileCaptureService: MobileCaptureService) {}

  @Get()
  async findAll(
    @AuthUser() user: AuthUserType,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.mobileCaptureService.findAll(
      user.siteId,
      page ? parseInt(page, 10) : 1,
      limit ? parseInt(limit, 10) : 20,
    );
  }

  @Get(':id')
  async findOne(
    @AuthUser() user: AuthUserType,
    @Param('id') id: string,
  ) {
    return this.mobileCaptureService.findOne(id, user.siteId);
  }

  @Post('photo')
  async uploadPhoto(
    @AuthUser() user: AuthUserType,
    @Body('lat') lat: string,
    @Body('lng') lng: string,
    @Body('accuracy') accuracy: string,
  ) {
    return this.mobileCaptureService.uploadPhoto(
      lat,
      lng,
      accuracy,
      user.siteId,
      user.username,
    );
  }

  @Post('combined')
  async uploadCombined(
    @AuthUser() user: AuthUserType,
    @Body('lat') lat: string,
    @Body('lng') lng: string,
    @Body('accuracy') accuracy: string,
    @Body('notes') notes: string,
  ) {
    return this.mobileCaptureService.uploadCombined(
      lat,
      lng,
      accuracy,
      notes,
      user.siteId,
      user.username,
    );
  }

  @Patch(':captureId/notes')
  async updateNotes(
    @AuthUser() user: AuthUserType,
    @Param('captureId') captureId: string,
    @Body() body: UpdateNotesDto,
  ) {
    return this.mobileCaptureService.updateNotes(
      captureId,
      body.notes,
      user.siteId,
    );
  }

  @Patch(':captureId/coordinates')
  async updateCoordinates(
    @AuthUser() user: AuthUserType,
    @Param('captureId') captureId: string,
    @Body() body: UpdateCoordsDto,
  ) {
    return this.mobileCaptureService.updateCoordinates(
      captureId,
      body.lat,
      body.lng,
      body.accuracy ?? null,
      user.siteId,
    );
  }

  @Patch(':captureId')
  async linkTask(
    @AuthUser() user: AuthUserType,
    @Param('captureId') captureId: string,
    @Body('task_id') taskId: string,
  ) {
    return this.mobileCaptureService.update(captureId, { task_id: taskId }, user.siteId);
  }

  @Delete(':captureId')
  async remove(
    @AuthUser() user: AuthUserType,
    @Param('captureId') captureId: string,
  ) {
    return this.mobileCaptureService.remove(captureId, user.siteId);
  }
}
