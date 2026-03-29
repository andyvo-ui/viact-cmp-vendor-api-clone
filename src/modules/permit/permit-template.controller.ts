import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Post, Put, Query, UseGuards } from '@nestjs/common';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';
import { RawResponse } from 'src/common/decorators/raw-response.decorator';
import { PermitService } from './permit.service';

@RawResponse()
@Controller('permit-template')
@UseGuards(UmsAuthGuard)
export class PermitTemplateController {
  constructor(private readonly permitService: PermitService) {}

  @Get()
  findAll(@AuthUser() user: AuthUserType, @Query('category') category?: string) {
    return this.permitService.findAllTemplates(user.siteId, category);
  }

  @Get('category')
  getCategories(@AuthUser() user: AuthUserType) {
    return this.permitService.getTemplateCategories(user.siteId);
  }

  @Get(':id')
  findOne(@AuthUser() user: AuthUserType, @Param('id') id: string) {
    return this.permitService.findTemplateById(id, user.siteId);
  }

  @Post()
  create(@AuthUser() user: AuthUserType, @Body() body: any) {
    return this.permitService.createTemplate(user.siteId, body);
  }

  @Put(':id')
  update(@AuthUser() user: AuthUserType, @Param('id') id: string, @Body() body: any) {
    return this.permitService.updateTemplate(id, user.siteId, body);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@AuthUser() user: AuthUserType, @Param('id') id: string) {
    await this.permitService.deleteTemplate(id, user.siteId);
  }
}
