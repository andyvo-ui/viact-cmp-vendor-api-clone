import {
  Body, Controller, Delete, Get, HttpCode, HttpStatus,
  Param, Post, Put, Query, UploadedFile, UseGuards, UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';
import { RawResponse } from 'src/common/decorators/raw-response.decorator';
import { ForgeModelService } from './forge-model.service';

@RawResponse()
@Controller('forge-model')
@UseGuards(UmsAuthGuard)
export class ForgeModelController {
  constructor(private readonly forgeModelService: ForgeModelService) {}

  @Get()
  findAll(@AuthUser() user: AuthUserType, @Query('device_id') deviceId?: string) {
    return this.forgeModelService.findAll(user.siteId, deviceId);
  }

  @Get('upload-status')
  getUploadStatus(@AuthUser() user: AuthUserType) {
    return this.forgeModelService.getUploadStatus(user.siteId);
  }

  @Get(':id')
  findOne(@AuthUser() user: AuthUserType, @Param('id') id: string) {
    return this.forgeModelService.findOne(id, user.siteId);
  }

  @Post()
  create(@AuthUser() user: AuthUserType, @Body() body: any) {
    return this.forgeModelService.create(user.siteId, body);
  }

  @Put(':id')
  update(@AuthUser() user: AuthUserType, @Param('id') id: string, @Body() body: any) {
    return this.forgeModelService.update(id, user.siteId, body);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@AuthUser() user: AuthUserType, @Param('id') id: string) {
    await this.forgeModelService.remove(id, user.siteId);
  }

  @Post('upload/:id')
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(
    @AuthUser() user: AuthUserType,
    @Param('id') id: string,
    @UploadedFile() file: any,
  ) {
    return this.forgeModelService.handleUpload(id, user.siteId, file);
  }
}
