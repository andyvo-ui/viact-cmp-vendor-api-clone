import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';
import { RawResponse } from 'src/common/decorators/raw-response.decorator';
import { SiteplansService } from './siteplans.service';
import { CreateSiteplanDto } from './dto/create-siteplan.dto';
import { UpdateSiteplanDto } from './dto/update-siteplan.dto';

@RawResponse()
@Controller('visualize/siteplans')
@UseGuards(UmsAuthGuard)
export class SiteplansController {
  constructor(private readonly siteplansService: SiteplansService) {}

  @Get()
  getSiteplans(@AuthUser() user: AuthUserType) {
    return this.siteplansService.getAll(user.siteId);
  }

  @Get(':id')
  getSiteplan(@Param('id') id: string) {
    return this.siteplansService.getOne(id);
  }

  @Post()
  createSiteplan(
    @Body() body: CreateSiteplanDto,
    @AuthUser() user: AuthUserType,
  ) {
    return this.siteplansService.create(user.siteId, body);
  }

  @Patch(':id')
  async updateSiteplan(
    @Param('id') id: string,
    @Body() body: UpdateSiteplanDto,
  ) {
    try {
      const existing = await this.siteplansService.getOne(id);
      if (!existing) throw new Error('Siteplan does not exist');
      return this.siteplansService.update(id, body);
    } catch (e) {
      throw new BadRequestException(e.message);
    }
  }

  @Delete(':id')
  deleteSiteplan(@Param('id') id: string) {
    return this.siteplansService.delete(id);
  }
}
