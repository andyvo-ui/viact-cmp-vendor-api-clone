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
    // Auto-generate siteId if not provided
    const siteId = createDto.siteId || `ORG-${uuidv4().substring(0, 8).toUpperCase()}`;

    // Check if siteId already exists
    const existing = await this.organizationModel.findByPk(siteId);
    if (existing) {
      throw new ConflictException(`Organization with siteId '${siteId}' already exists`);
    }

    // If cicSiteId is provided, check for uniqueness
    if (createDto.cicSiteId) {
      const existingCic = await this.organizationModel.findOne({
        where: { cicSiteId: createDto.cicSiteId },
      });
      if (existingCic) {
        throw new ConflictException(
          `Organization with cicSiteId '${createDto.cicSiteId}' already exists`,
        );
      }
    }

    let parent: Organization | null = null;
    let level = 0;
    let path = `/${siteId}/`;

    // Validate and fetch parent if parentId is provided
    if (createDto.parentId) {
      parent = await this.organizationModel.findByPk(createDto.parentId);
      if (!parent) {
        throw new NotFoundException(
          `Parent organization with siteId '${createDto.parentId}' not found`,
        );
      }
      level = parent.level + 1;
      path = `${parent.path}${siteId}/`;
    }

    // Create the organization
    const organization = await this.organizationModel.create({
      ...createDto,
      siteId,
      level,
      path,
    });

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

    if (filters.parentId !== undefined) {
      where.parentId = filters.parentId;
    }

    if (filters.enableStatus !== undefined) {
      where.enableStatus = filters.enableStatus;
    }

    if (filters.regionCode) {
      where.regionCode = filters.regionCode;
    }

    if (filters.rootOnly) {
      where.parentId = null;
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
      order: [
        ['level', 'ASC'],
        ['siteId', 'ASC'],
      ],
    };

    // Include children if requested
    if (includeChildren) {
      queryOptions.include = [
        {
          model: Organization,
          as: 'children',
          separate: true,
          order: [['siteId', 'ASC']],
        },
      ];
    }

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
   * Find organization by siteId
   */
  async findOne(siteId: string, includeChildren: boolean = false): Promise<Organization> {
    const queryOptions: any = {
      where: { siteId },
    };

    if (includeChildren) {
      queryOptions.include = [
        {
          model: Organization,
          as: 'children',
          separate: true,
          order: [['siteId', 'ASC']],
        },
      ];
    }

    const organization = await this.organizationModel.findOne(queryOptions);

    if (!organization) {
      throw new NotFoundException(`Organization with siteId '${siteId}' not found`);
    }

    return organization;
  }

  /**
   * Find multiple organizations by a list of siteIds.
   */
  async findManyBySiteIds(siteIds: string[]): Promise<Organization[]> {
    if (!Array.isArray(siteIds) || siteIds.length === 0) {
      return [];
    }
    return this.organizationModel.findAll({
      where: { siteId: siteIds },
    });
  }

  /**
   * Find organization by cicSiteId
   */
  async findByCicSiteId(
    cicSiteId: number,
    includeChildren: boolean = false,
  ): Promise<Organization> {
    const queryOptions: any = {
      where: { cicSiteId },
    };

    if (includeChildren) {
      queryOptions.include = [
        {
          model: Organization,
          as: 'children',
          separate: true,
          order: [['siteId', 'ASC']],
        },
      ];
    }

    const organization = await this.organizationModel.findOne(queryOptions);

    if (!organization) {
      throw new NotFoundException(`Organization with cicSiteId '${cicSiteId}' not found`);
    }

    return organization;
  }

  /**
   * Find multiple organizations by a list of cicSiteIds.
   */
  async findManyByCicSiteIds(cicSiteIds: number[]): Promise<Organization[]> {
    if (!Array.isArray(cicSiteIds) || cicSiteIds.length === 0) {
      return [];
    }
    return this.organizationModel.findAll({
      where: { cicSiteId: cicSiteIds },
    });
  }

  /**
   * Get the complete hierarchy tree for an organization
   */
  async getHierarchyTree(siteId: string): Promise<Organization> {
    const organization = await this.findOne(siteId);

    // Fetch all descendants
    const descendants = await this.organizationModel.findAll({
      where: {
        path: {
          [Op.like]: `${organization.path}%`,
        },
        siteId: {
          [Op.ne]: siteId,
        },
      },
      order: [
        ['level', 'ASC'],
        ['siteId', 'ASC'],
      ],
    });

    // Build the tree structure
    const orgMap = new Map<string, Organization>();
    orgMap.set(organization.siteId, organization);

    descendants.forEach((desc) => {
      orgMap.set(desc.siteId, desc);
    });

    // Attach children to their parents
    descendants.forEach((desc) => {
      if (desc.parentId && orgMap.has(desc.parentId)) {
        const parent = orgMap.get(desc.parentId);
        if (!parent.children) {
          parent.children = [];
        }
        parent.children.push(desc);
      }
    });

    return organization;
  }

  /**
   * Get all ancestors of an organization
   */
  async getAncestors(siteId: string): Promise<Organization[]> {
    const organization = await this.findOne(siteId);
    return organization.getAncestors();
  }

  /**
   * Get all descendants of an organization
   */
  async getDescendants(siteId: string): Promise<Organization[]> {
    const organization = await this.findOne(siteId);
    return organization.getDescendants();
  }

  /**
   * Update an organization
   */
  async update(siteId: string, updateDto: UpdateOrganizationDto): Promise<Organization> {
    const organization = await this.findOne(siteId);

    // If cicSiteId is being updated, check for uniqueness
    if (updateDto.cicSiteId && updateDto.cicSiteId !== organization.cicSiteId) {
      const existingCic = await this.organizationModel.findOne({
        where: {
          cicSiteId: updateDto.cicSiteId,
          siteId: { [Op.ne]: siteId },
        },
      });
      if (existingCic) {
        throw new ConflictException(
          `Organization with cicSiteId '${updateDto.cicSiteId}' already exists`,
        );
      }
    }

    // If parentId is being updated, validate and recalculate path
    if (updateDto.parentId !== undefined && updateDto.parentId !== organization.parentId) {
      if (updateDto.parentId === null) {
        // Moving to root level
        organization.level = 0;
        organization.path = `/${organization.siteId}/`;
      } else {
        // Moving to a new parent
        const newParent = await this.organizationModel.findByPk(updateDto.parentId);
        if (!newParent) {
          throw new NotFoundException(
            `Parent organization with siteId '${updateDto.parentId}' not found`,
          );
        }

        // Prevent circular references
        if (newParent.path?.startsWith(organization.path)) {
          throw new BadRequestException('Cannot move an organization to one of its descendants');
        }

        organization.level = newParent.level + 1;
        organization.path = `${newParent.path}${organization.siteId}/`;
      }

      organization.parentId = updateDto.parentId;

      // Update paths of all descendants
      await this.updateDescendantPaths(organization);
    }

    // Update other fields
    Object.assign(organization, updateDto);
    await organization.save();

    return organization;
  }

  /**
   * Delete an organization
   */
  async remove(siteId: string): Promise<void> {
    const organization = await this.findOne(siteId);

    // Check if organization has children
    const childCount = await this.organizationModel.count({
      where: { parentId: siteId },
    });

    if (childCount > 0) {
      throw new BadRequestException(
        `Cannot delete organization with siteId '${siteId}' because it has ${childCount} child organization(s)`,
      );
    }

    await organization.destroy();
  }

  /**
   * Update paths of all descendants when parent changes
   */
  private async updateDescendantPaths(organization: Organization): Promise<void> {
    const descendants = await organization.getDescendants();

    for (const descendant of descendants) {
      // Calculate new path based on the updated parent path
      const oldPathPrefix = descendant.path.substring(
        0,
        descendant.path.indexOf(descendant.siteId),
      );
      const newPathPrefix = organization.path;

      // Find where descendant's path diverges from organization's old path
      const relativePath = descendant.path.substring(organization.path.length);
      descendant.path = `${newPathPrefix}${relativePath}`;

      // Update level
      const pathSegments = descendant.path.split('/').filter((s) => s);
      descendant.level = pathSegments.length - 1;

      await descendant.save();
    }
  }

  /**
   * Validate that all siteIds exist in the organizations table
   * @param siteIds Array of siteIds to validate
   * @param requireCicSiteId If true, also validates that all organizations have cicSiteId
   */
  async validateSiteIds(siteIds: string[]): Promise<void> {
    if (!Array.isArray(siteIds) || siteIds.length === 0) {
      return;
    }

    const organizations = await this.findManyBySiteIds(siteIds);
    const existingSiteIdSet = new Set(organizations.map((org) => org.siteId));
    const invalidSiteIds = siteIds.filter((siteId) => !existingSiteIdSet.has(siteId));

    if (invalidSiteIds.length > 0) {
      throw new BadRequestException(
        `Invalid siteId(s): ${invalidSiteIds.join(', ')}. Please ensure all siteIds exist.`,
      );
    }
  }

  /**
   * Validate that all cicSiteIds exist in the organizations table
   * @param cicSiteIds Array of cicSiteIds to validate
   */
  async validateCicSiteIds(cicSiteIds: number[]): Promise<void> {
    if (!Array.isArray(cicSiteIds) || cicSiteIds.length === 0) {
      return;
    }

    const organizations = await this.findManyByCicSiteIds(cicSiteIds);
    const existingCicSiteIdSet = new Set(
      organizations
        .map((org) => org.cicSiteId)
        .filter((id): id is number => id !== null && id !== undefined),
    );
    const invalidCicSiteIds = cicSiteIds.filter((id) => !existingCicSiteIdSet.has(id));

    if (invalidCicSiteIds.length > 0) {
      throw new BadRequestException(
        `Invalid cicSiteId(s): ${invalidCicSiteIds.join(', ')}. Please ensure all cicSiteIds exist.`,
      );
    }
  }

  /**
   * Batch resolve organization IDs - fetches all organizations once and resolves using JavaScript
   * This is more efficient than calling MySQL multiple times
   * @param requests Array of objects with siteId and/or cicSiteId
   * @returns Array of resolved { siteId, cicSiteId } objects in the same order as input
   */
  async batchResolveOrganizationIds(
    requests: Array<{ siteId?: string; cicSiteId?: number }>,
  ): Promise<Array<{ siteId: string; cicSiteId: number }>> {
    if (!Array.isArray(requests) || requests.length === 0) {
      return [];
    }

    const uniqueSiteIds = [
      ...new Set(
        requests.map((req) => req.siteId).filter((id): id is string => id !== undefined),
      ),
    ];

    const uniqueCicSiteIds = [
      ...new Set(
        requests
          .map((req) => req.cicSiteId)
          .filter((id): id is number => id !== undefined && id !== null),
      ),
    ];

    const allIds = [...uniqueSiteIds, ...uniqueCicSiteIds.map(String)];
    if (allIds.length === 0) {
      throw new BadRequestException('Either siteId or cicSiteId is required for each request');
    }

    const [orgsBySiteId, orgsByCicSiteId] = await Promise.all([
      uniqueSiteIds.length > 0 ? this.findManyBySiteIds(uniqueSiteIds) : Promise.resolve([]),
      uniqueCicSiteIds.length > 0
        ? this.findManyByCicSiteIds(uniqueCicSiteIds)
        : Promise.resolve([]),
    ]);

    const siteIdMap = new Map<string, Organization>();
    const cicSiteIdMap = new Map<number, Organization>();

    orgsBySiteId.forEach((org) => {
      siteIdMap.set(org.siteId, org);
      if (org.cicSiteId) {
        cicSiteIdMap.set(org.cicSiteId, org);
      }
    });

    orgsByCicSiteId.forEach((org) => {
      siteIdMap.set(org.siteId, org);
      if (org.cicSiteId) {
        cicSiteIdMap.set(org.cicSiteId, org);
      }
    });

    return requests.map((req) => {
      if (!req.siteId && !req.cicSiteId) {
        throw new BadRequestException('Either siteId or cicSiteId is required');
      }

      let org: Organization | undefined;

      if (req.siteId) {
        org = siteIdMap.get(req.siteId);
        if (!org) {
          throw new BadRequestException(
            `Invalid siteId: ${req.siteId}. Please ensure the siteId exists in the organizations table.`,
          );
        }
      } else if (req.cicSiteId) {
        org = cicSiteIdMap.get(req.cicSiteId);
        if (!org) {
          throw new BadRequestException(
            `Invalid cicSiteId: ${req.cicSiteId}. Please ensure the cicSiteId exists in the organizations table.`,
          );
        }
      }

      if (!org!.cicSiteId) {
        throw new BadRequestException(
          `Organization with siteId '${org!.siteId}' does not have a cicSiteId`,
        );
      }

      return {
        siteId: org!.siteId,
        cicSiteId: org!.cicSiteId,
      };
    });
  }
}
