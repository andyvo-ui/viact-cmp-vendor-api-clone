import {
  Body, Controller, Delete, Get, Param, Post, Put, Query, UseGuards,
} from '@nestjs/common';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { RawResponse } from 'src/common/decorators/raw-response.decorator';
import { ObjectsMappingService } from './objects-mapping.service';

@RawResponse()
@Controller('objects-mapping')
@UseGuards(UmsAuthGuard)
export class ObjectsMappingController {
  constructor(private readonly objectsMappingService: ObjectsMappingService) {}

  @Get()
  async findAll(@AuthUser() user: any, @Query() query: Record<string, any>) {
    return this.objectsMappingService.findAll(user.siteId, query);
  }

  @Post()
  async create(@AuthUser() user: any, @Body() body: any) {
    return this.objectsMappingService.create(user.siteId, body);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() body: any) {
    return this.objectsMappingService.update(id, body);
  }

  @Post('upsert')
  async upsert(@Body() body: any[]) {
    return this.objectsMappingService.upsert(body);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.objectsMappingService.remove(id);
  }
}
