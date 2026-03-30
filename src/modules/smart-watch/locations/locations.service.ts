import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { SmartMonitoringDeviceLocation } from '../../../database/models/smart-monitoring-device-location.model';
import { ISmartWatchLocation } from './interfaces/locations.interface';
import { CreateLocationDto } from './dto/create-location.dto';
import { UpdateLocationDto } from './dto/update-location.dto';
import { v4 as uuidv4 } from 'uuid';
import { Op } from 'sequelize';

@Injectable()
export class LocationsService {
  constructor(
    @InjectModel(SmartMonitoringDeviceLocation)
    private readonly locationModel: typeof SmartMonitoringDeviceLocation,
  ) {}

  /**
   * List all locations for a company
   */
  async listLocations(companyCode?: string): Promise<ISmartWatchLocation[]> {
    const whereClause: any = {};

    if (companyCode) {
      whereClause.siteId = companyCode;
    }

    const locations = await this.locationModel.findAll({
      where: whereClause,
      order: [['createdAt', 'DESC']],
    });

    return locations.map(loc => this.transformToISmartWatchLocation(loc));
  }

  /**
   * Get location by ID
   */
  async getLocationById(locationId: string): Promise<ISmartWatchLocation> {
    const location = await this.locationModel.findByPk(locationId);

    if (!location) {
      throw new NotFoundException(`Location with id ${locationId} not found`);
    }

    return this.transformToISmartWatchLocation(location);
  }

  /**
   * Create new location
   */
  async createLocation(dto: CreateLocationDto): Promise<ISmartWatchLocation> {
    // Check if location name already exists for this company
    const existing = await this.locationModel.findOne({
      where: {
        siteId: dto.company_code,
        name: dto.name,
      },
    });

    if (existing) {
      throw new BadRequestException(`Location with name "${dto.name}" already exists`);
    }

    const location = await this.locationModel.create({
      id: uuidv4(),
      siteId: dto.company_code,
      name: dto.name,
      description: dto.description || null,
      deviceLimit: dto.limit || 0,
    });

    return this.transformToISmartWatchLocation(location);
  }

  /**
   * Update location
   */
  async updateLocation(locationId: string, dto: UpdateLocationDto): Promise<ISmartWatchLocation> {
    const location = await this.locationModel.findByPk(locationId);

    if (!location) {
      throw new NotFoundException(`Location with id ${locationId} not found`);
    }

    // Check if new name conflicts with existing location
    if (dto.name && dto.name !== location.name) {
      const existing = await this.locationModel.findOne({
        where: {
          siteId: location.siteId,
          name: dto.name,
          id: { [Op.ne]: locationId },
        },
      });

      if (existing) {
        throw new BadRequestException(`Location with name "${dto.name}" already exists`);
      }
    }

    if (dto.name) location.name = dto.name;
    if (dto.description !== undefined) location.description = dto.description;
    if (dto.limit !== undefined) location.deviceLimit = dto.limit;

    await location.save();

    return this.transformToISmartWatchLocation(location);
  }

  /**
   * Delete location
   */
  async deleteLocation(locationId: string): Promise<{ success: boolean }> {
    const location = await this.locationModel.findByPk(locationId);

    if (!location) {
      throw new NotFoundException(`Location with id ${locationId} not found`);
    }

    await location.destroy();

    return { success: true };
  }

  /**
   * Transform CMP model to ECMP UI format
   */
  private transformToISmartWatchLocation(location: SmartMonitoringDeviceLocation): ISmartWatchLocation {
    return {
      id: location.id,
      company_code: location.siteId,
      name: location.name,
      description: location.description || undefined,
      limit: location.deviceLimit,
      created_at: location.createdAt.toISOString(),
      updated_at: location.updatedAt.toISOString(),
    };
  }
}
