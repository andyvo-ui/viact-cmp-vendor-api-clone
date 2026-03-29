import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';
import { RawResponse } from 'src/common/decorators/raw-response.decorator';
import { EnginesService } from './engines.service';

@Controller('engines')
@UseGuards(UmsAuthGuard)
@RawResponse()
export class EnginesController {
  constructor(private readonly enginesService: EnginesService) {}

  @Get()
  async findAll(
    @AuthUser() user: AuthUserType,
    @Query('show_on_home') show_on_home?: string,
    @Query('q') q?: string,
  ) {
    return this.enginesService.getAll({
      siteId: user.siteId,
      isSuperAdmin: user.role === 'super_admin',
      q,
      show_on_home: show_on_home === 'true' ? true : show_on_home === 'false' ? false : undefined,
    });
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.enginesService.getOne(id);
  }

  @Post()
  async create(@Body() body: any) {
    return this.enginesService.create(body);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() body: any) {
    return this.enginesService.update(id, body);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.enginesService.delete(id);
  }
}
