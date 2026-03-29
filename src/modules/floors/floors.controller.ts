import {
  Body, Controller, Delete, Get, Param, Post, Put, Query, UseGuards,
} from '@nestjs/common';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { RawResponse } from 'src/common/decorators/raw-response.decorator';
import { FloorsService } from './floors.service';

@RawResponse()
@Controller('floors')
@UseGuards(UmsAuthGuard)
export class FloorsController {
  constructor(private readonly floorsService: FloorsService) {}

  @Get()
  async findAll(
    @AuthUser() user: any,
    @Query('page') page = 1,
    @Query('limit') limit = 1000,
  ) {
    return this.floorsService.findAll(user.siteId, +page, +limit);
  }

  @Post()
  async create(@AuthUser() user: any, @Body() body: any) {
    return this.floorsService.create(user.siteId, body);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() body: any) {
    return this.floorsService.update(id, body);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.floorsService.remove(id);
  }
}
