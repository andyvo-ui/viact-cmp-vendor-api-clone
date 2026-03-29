import { Body, Controller, Delete, Get, Param, Post, Put, Query, UseGuards } from '@nestjs/common';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';
import { RawResponse } from 'src/common/decorators/raw-response.decorator';
import { WorkersService } from './workers.service';

@Controller('workers')
@UseGuards(UmsAuthGuard)
@RawResponse()
export class WorkersController {
  constructor(private readonly workersService: WorkersService) {}

  @Get()
  findAll(
    @AuthUser() user: AuthUserType,
    @Query('q') q?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.workersService.findAll(
      user.siteId,
      q,
      page ? parseInt(page, 10) : 1,
      limit ? parseInt(limit, 10) : 20,
    );
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.workersService.findOne(id);
  }

  @Post()
  create(@AuthUser() user: AuthUserType, @Body() body: any) {
    return this.workersService.create(user.siteId, body);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() body: any) {
    return this.workersService.update(id, body);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.workersService.remove(id);
  }
}
