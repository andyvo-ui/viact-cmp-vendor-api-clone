import { Body, Controller, Delete, Get, Param, Post, Put, Query, UseGuards } from '@nestjs/common';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';
import { RawResponse } from 'src/common/decorators/raw-response.decorator';
import { BoundariesService } from './boundaries.service';

@Controller('boundaries')
@UseGuards(UmsAuthGuard)
@RawResponse()
export class BoundariesController {
  constructor(private readonly boundariesService: BoundariesService) {}

  @Get('drone-videos')
  getDroneVideos(
    @AuthUser() user: AuthUserType,
    @Query('company_code') company_code?: string,
    @Query('name') name?: string,
    @Query('from_date') from_date?: string,
    @Query('to_date') to_date?: string,
    @Query('order_direction') order_direction?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.boundariesService.getDroneVideos({
      company_code: company_code || user.siteId,
      name,
      from_date,
      to_date,
      order_direction,
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : 100,
    });
  }

  @Get('annotations/list')
  getAnnotationsList(@AuthUser() user: AuthUserType, @Query() query: any) {
    return this.boundariesService.getAnnotations(query, user.siteId);
  }

  @Get('annotations/by-ids')
  getAnnotationsByIds(@Query('ids') ids: string | string[]) {
    const idArray = Array.isArray(ids) ? ids : ids ? ids.split(',') : [];
    return this.boundariesService.getAnnotationsByIds(idArray);
  }

  @Get('annotations/:id')
  getAnnotation(@Param('id') id: string) {
    return this.boundariesService.getAnnotationById(id);
  }

  @Post('annotations')
  createAnnotation(@AuthUser() user: AuthUserType, @Body() body: any) {
    return this.boundariesService.createAnnotation(body, user.siteId);
  }

  @Put('annotations/:id')
  updateAnnotation(@Param('id') id: string, @Body() body: any) {
    return this.boundariesService.updateAnnotation(id, body);
  }

  @Delete('annotations/:id')
  deleteAnnotation(@Param('id') id: string) {
    return this.boundariesService.deleteAnnotation(id);
  }

  @Get(':id/overlap-videos')
  getOverlapVideos(@Param('id') _id: string, @Query() _query: any) {
    return { rows: [], count: 0 };
  }

  @Get(':boundaryId/annotations')
  getBoundaryAnnotations(
    @AuthUser() user: AuthUserType,
    @Param('boundaryId') boundaryId: string,
    @Query() query: any,
  ) {
    return this.boundariesService.getBoundaryAnnotations(boundaryId, query, user.siteId);
  }

  @Get(':id')
  getBoundary(@AuthUser() user: AuthUserType, @Param('id') id: string) {
    return this.boundariesService.getBoundaryById(id, user.siteId);
  }

  @Get()
  getBoundaries(@AuthUser() user: AuthUserType, @Query() query: any) {
    return this.boundariesService.getBoundaries(query, user.siteId);
  }

  @Post()
  createBoundary(@AuthUser() user: AuthUserType, @Body() body: any) {
    return this.boundariesService.createBoundary(body, user.siteId);
  }

  @Put(':id')
  updateBoundary(@AuthUser() user: AuthUserType, @Param('id') id: string, @Body() body: any) {
    return this.boundariesService.updateBoundary(id, body, user.siteId);
  }
}
