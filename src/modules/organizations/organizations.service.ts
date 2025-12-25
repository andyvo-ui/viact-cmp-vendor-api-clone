import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { v4 as uuidv4 } from 'uuid';
import { Organization } from 'src/database/models/organization.model';
import { CreateOrganizationDto } from './dto/create.organization.param.dto';
import { UpdateOrganizationDto } from './dto/update.organization.param.dto';
import { QueryOrganizationDto } from './dto/list.organization.param.dto';

/**
 * Service for managing hierarchical organization/site data
 */
@Injectable()
export class OrganizationsService {
  constructor(
    @InjectModel(Organization)
    private organizationModel: typeof Organization,
  ) {}

  /**
   * Create a new organization
   */
  async create(createDto: CreateOrganizationDto): Promise<Organization> {
    // Create the organization
    const organization = await this.organizationModel.create(createDto as any);

    return organization;
  }

  /**
   * Query organizations with filtering and pagination
   */
  async findAll(query: QueryOrganizationDto): Promise<{
    data: Organization[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  }> {
    const { page = 1, pageSize = 20, includeChildren = false, ...filters } = query;
    const offset = (page - 1) * pageSize;

    // Build where clause
    const where: any = {};

    if (filters.type !== undefined) {
      where.type = filters.type;
    }

    if (filters.enableStatus !== undefined) {
      where.enableStatus = filters.enableStatus;
    }

    if (filters.regionCode) {
      where.regionCode = filters.regionCode;
    }

    if (filters.searchName) {
      where[Op.or] = [
        { fullName: { [Op.like]: `%${filters.searchName}%` } },
        { name: { [Op.like]: `%${filters.searchName}%` } },
        { nameEn: { [Op.like]: `%${filters.searchName}%` } },
      ];
    }

    // Query options
    const queryOptions: any = {
      where,
      limit: pageSize,
      offset,
      order: [['createdAt', 'DESC']],
    };

    const { rows: data, count: total } = await this.organizationModel.findAndCountAll(queryOptions);

    const totalPages = Math.ceil(total / pageSize);

    return {
      data,
      total,
      page,
      pageSize,
      totalPages,
    };
  }

  /**
   * Find organization by id
   */
  async findOne(id: string): Promise<Organization> {
    const queryOptions: any = {
      where: { id },
    };

    const organization = await this.organizationModel.findOne(queryOptions);

    if (!organization) {
      throw new NotFoundException(`Organization with id '${id}' not found`);
    }

    return organization;
  }

  /**
   * Update an organization
   */
  async update(id: string, updateDto: UpdateOrganizationDto): Promise<Organization> {
    const organization = await this.organizationModel.findByPk(id);
    if (!organization) {
      throw new NotFoundException(`Organization with id '${id}' not found`);
    }

    // Update other fields
    Object.assign(organization, updateDto);
    await organization.save();

    return organization;
  }

  /**
   * Delete an organization
   */
  async remove(id: string): Promise<void> {
    const result = await this.organizationModel.destroy({ where: { id } });
    if (result === 0) {
      throw new NotFoundException(`Organization with id '${id}' not found`);
    }
  }
}
