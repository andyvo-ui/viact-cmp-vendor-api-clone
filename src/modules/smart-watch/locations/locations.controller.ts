import { Controller, Get, Post, Put, Delete, Body, Param, Query, HttpCode, HttpStatus } from '@nestjs/common';
import { LocationsService } from './locations.service';
import { CreateLocationDto } from './dto/create-location.dto';
import { UpdateLocationDto } from './dto/update-location.dto';
import { RawResponse } from '../../../common/decorators/raw-response.decorator';

@RawResponse()
@Controller('api/smart-watch-location')
export class LocationsController {
  constructor(private readonly locationsService: LocationsService) {}

  /**
   * GET /api/smart-watch-location
   * List all locations (optionally filter by company)
   */
  @Get()
  async listLocations(@Query('company_code') companyCode?: string) {
    return this.locationsService.listLocations(companyCode);
  }

  /**
   * POST /api/smart-watch-location
   * Create new location
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createLocation(@Body() dto: CreateLocationDto) {
    return this.locationsService.createLocation(dto);
  }

  /**
   * GET /api/smart-watch-location/:id
   * Get location by ID
   */
  @Get(':id')
  async getLocationById(@Param('id') id: string) {
    return this.locationsService.getLocationById(id);
  }

  /**
   * PUT /api/smart-watch-location/:id
   * Update location
   */
  @Put(':id')
  async updateLocation(
    @Param('id') id: string,
    @Body() dto: UpdateLocationDto,
  ) {
    return this.locationsService.updateLocation(id, dto);
  }

  /**
   * DELETE /api/smart-watch-location/:id
   * Delete location
   */
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async deleteLocation(@Param('id') id: string) {
    return this.locationsService.deleteLocation(id);
  }
}
