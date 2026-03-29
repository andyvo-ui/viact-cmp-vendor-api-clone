import {
  Controller,
  Get,
  Put,
  Param,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Location } from 'src/database/models/location.model';
import { Company } from 'src/database/models/company.model';
import { UmsAuthGuard } from 'src/auth/guards/ums.auth.guard';
import { RawResponse } from 'src/common/decorators/raw-response.decorator';

@RawResponse()
@Controller('weather')
export class WeatherController {
  constructor(
    @InjectModel(Location) private readonly locationModel: typeof Location,
    @InjectModel(Company) private readonly companyModel: typeof Company,
  ) {}

  @Get('locations')
  getLocations() {
    return this.locationModel.findAll();
  }

  @UseGuards(UmsAuthGuard)
  @Put('locations/default/:id')
  async updateDefaultLocation(@Param('id') id: string, @Request() req) {
    const company_code = req.user?.siteId;
    const company = await this.companyModel.findOne({ where: { siteId: company_code } });
    if (company) {
      const loc = (company.location && typeof company.location === 'object')
        ? { ...(company.location as any), weather_location_id: id }
        : { weather_location_id: id };
      company.location = loc;
      await company.save();
    }
    return {};
  }

  @Get('today')
  async getToday(@Query('location_id') locationId: string) {
    const location = await this.locationModel.findByPk(locationId);
    return {
      location: location
        ? { name: location.name, lon: location.lon, lat: location.lat }
        : null,
      hourly: [],
      daily: [],
    };
  }
}
