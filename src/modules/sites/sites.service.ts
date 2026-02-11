import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { v4 as uuidv4 } from 'uuid';
import { Company } from 'src/database/models/company.model';
import { Organization } from 'src/database/models/organization.model';
import { SiteSpVendorKey } from 'src/database/models/site-sp-vendor-key.model';
import { SiteSpVendorSyncState } from 'src/database/models/site-sp-vendor-sync-state.model';
import { CompanySetting } from 'src/database/models/company-setting.model';
import { CreateSiteDto } from './dto/create.site.param.dto';
import { UpdateSiteDto } from './dto/update.site.param.dto';
import { QuerySiteDto } from './dto/list.site.param.dto';
import { SetupVendorApiKeyDto } from './dto/setup-vendor-api-key.param.dto';

/**
 * Service for managing sites
 */
@Injectable()
export class SitesService {
  constructor(
    @InjectModel(Company)
    private companyModel: typeof Company,
    @InjectModel(Organization)
    private organizationModel: typeof Organization,
    @InjectModel(SiteSpVendorKey)
    private siteSpVendorKeyModel: typeof SiteSpVendorKey,
    @InjectModel(SiteSpVendorSyncState)
    private siteSpVendorSyncStateModel: typeof SiteSpVendorSyncState,
    @InjectModel(CompanySetting)
    private companySettingModel: typeof CompanySetting,
  ) {}

  /**
   * Create a new site
   */
  async create(createDto: CreateSiteDto): Promise<Company> {
    // Auto-generate id if not provided
    const id = uuidv4();

    // Check if external siteId already exists
    if (createDto.siteId) {
      const existingBySiteId = await this.companyModel.findOne({
        where: { siteId: createDto.siteId },
      });
      if (existingBySiteId) {
        throw new ConflictException(`Site with siteId '${createDto.siteId}' already exists`);
      }
    }

    // Check if cicSiteId already exists
    if (createDto.cicSiteId) {
      const existingByCicSiteId = await this.companyModel.findOne({
        where: { cicSiteId: createDto.cicSiteId },
      });
      if (existingByCicSiteId) {
        throw new ConflictException(`Site with cicSiteId '${createDto.cicSiteId}' already exists`);
      }
    }

    // Validate org_id if provided
    if (createDto.org_id) {
      const organization = await this.organizationModel.findByPk(createDto.org_id);
      if (!organization) {
        throw new NotFoundException(`Organization with id '${createDto.org_id}' not found`);
      }
    }

    // Create the site
    const company = await this.companyModel.create({
      ...createDto,
      id,
    });

    return company;
  }

  /**
   * Query sites with filtering and pagination
   */
  async findAll(query: QuerySiteDto): Promise<{
    data: Company[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  }> {
    const { page = 1, pageSize = 20, includeOrg = false, ...filters } = query;
    const offset = (page - 1) * pageSize;

    // Build where clause
    const where: any = {};

    if (filters.org_id) {
      where.org_id = filters.org_id;
    }

    if (filters.siteId) {
      where.siteId = filters.siteId;
    }

    if (filters.cicSiteId) {
      where.cicSiteId = filters.cicSiteId;
    }

    if (filters.industry) {
      where.industry = filters.industry;
    }

    if (filters.searchName) {
      where[Op.or] = [{ name: { [Op.like]: `%${filters.searchName}%` } }];
    }

    // Query options
    const queryOptions: any = {
      where,
      limit: pageSize,
      offset,
      order: [['created_at', 'DESC']],
    };

    // Include organization if requested
    if (includeOrg) {
      queryOptions.include = [
        {
          model: Organization,
          as: 'org',
          required: false,
        },
      ];
    }

    const { rows: data, count: total } = await this.companyModel.findAndCountAll(queryOptions);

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
   * Find site by id
   */
  async findOne(id: string, includeOrg: boolean = false): Promise<Company> {
    const queryOptions: any = {
      where: { id },
    };

    if (includeOrg) {
      queryOptions.include = [
        {
          model: Organization,
          as: 'org',
          required: false,
        },
      ];
    }

    const company = await this.companyModel.findOne(queryOptions);

    if (!company) {
      throw new NotFoundException(`Site with id '${id}' not found`);
    }

    return company;
  }

  /**
   * Find site by cicSiteId
   */
  async findByCicSiteId(cicSiteId: number, includeOrg: boolean = false): Promise<Company> {
    const queryOptions: any = {
      where: { cicSiteId },
    };

    if (includeOrg) {
      queryOptions.include = [
        {
          model: Organization,
          as: 'org',
          required: false,
        },
      ];
    }

    const company = await this.companyModel.findOne(queryOptions);

    if (!company) {
      throw new NotFoundException(`Site with cicSiteId '${cicSiteId}' not found`);
    }

    return company;
  }

  /**
   * Find multiple sites by a list of siteIds.
   */
  async findManyBySiteIds(siteIds: string[]): Promise<Company[]> {
    if (!Array.isArray(siteIds) || siteIds.length === 0) {
      return [];
    }
    return this.companyModel.findAll({
      where: { siteId: siteIds },
    });
  }

  /**
   * Find multiple sites by a list of cicSiteIds.
   */
  async findManyByCicSiteIds(cicSiteIds: number[]): Promise<Company[]> {
    if (!Array.isArray(cicSiteIds) || cicSiteIds.length === 0) {
      return [];
    }
    return this.companyModel.findAll({
      where: { cicSiteId: cicSiteIds },
    });
  }

  /**
   * Update a site
   */
  async update(id: string, updateDto: UpdateSiteDto): Promise<Company> {
    const company = await this.findOne(id);

    // Check if cicSiteId is being updated and if it already exists
    if (updateDto.cicSiteId && updateDto.cicSiteId !== company.cicSiteId) {
      const existingByCicSiteId = await this.companyModel.findOne({
        where: { cicSiteId: updateDto.cicSiteId },
      });
      if (existingByCicSiteId && existingByCicSiteId.id !== id) {
        throw new ConflictException(`Site with cicSiteId '${updateDto.cicSiteId}' already exists`);
      }
    }

    // Check if external siteId is being updated and if it already exists
    if (updateDto.siteId && updateDto.siteId !== company.siteId) {
      const existingBySiteId = await this.companyModel.findOne({
        where: { siteId: updateDto.siteId },
      });
      if (existingBySiteId && existingBySiteId.id !== id) {
        throw new ConflictException(`Site with siteId '${updateDto.siteId}' already exists`);
      }
    }

    // Validate org_id if being updated
    if (updateDto.org_id && updateDto.org_id !== company.org_id) {
      const organization = await this.organizationModel.findByPk(updateDto.org_id);
      if (!organization) {
        throw new NotFoundException(`Organization with id '${updateDto.org_id}' not found`);
      }
    }

    // Update fields
    Object.assign(company, updateDto);
    await company.save();

    return company;
  }

  /**
   * Delete a site
   */
  async remove(id: string): Promise<void> {
    const company = await this.findOne(id);
    await company.destroy();
  }

  /**
   * Validate that all siteIds exist in the companies table
   * @param siteIds Array of siteIds to validate
   */
  async validateSiteIds(siteIds: string[]): Promise<void> {
    if (!Array.isArray(siteIds) || siteIds.length === 0) {
      return;
    }
    const companies = await this.findManyBySiteIds(siteIds);
    const existingSiteIdSet = new Set(companies.map((company) => company.siteId));
    const invalidSiteIds = siteIds.filter((id) => !existingSiteIdSet.has(id));
    if (invalidSiteIds.length > 0) {
      throw new BadRequestException(
        `Invalid siteId(s): ${invalidSiteIds.join(', ')}. Please ensure all siteIds exist in the companies table.`,
      );
    }
  }

  /**
   * Validate that all cicSiteIds exist in the companies table
   * @param cicSiteIds Array of cicSiteIds to validate
   */
  async validateCicSiteIds(cicSiteIds: number[]): Promise<void> {
    if (!Array.isArray(cicSiteIds) || cicSiteIds.length === 0) {
      return;
    }

    const companies = await this.findManyByCicSiteIds(cicSiteIds);
    const existingCicSiteIdSet = new Set(
      companies
        .map((company) => company.cicSiteId)
        .filter((id): id is number => id !== null && id !== undefined),
    );
    const invalidCicSiteIds = cicSiteIds.filter((id) => !existingCicSiteIdSet.has(id));

    if (invalidCicSiteIds.length > 0) {
      throw new BadRequestException(
        `Invalid cicSiteId(s): ${invalidCicSiteIds.join(
          ', ',
        )}. Please ensure all cicSiteIds exist in the companies table.`,
      );
    }
  }

  /**
   * Batch resolve site IDs - fetches all sites once and resolves using JavaScript
   * This is more efficient than calling MySQL multiple times
   * @param requests Array of objects with siteId and/or cicSiteId
   * @returns Array of resolved { id, siteId, cicSiteId } objects in the same order as input
   */
  async batchResolveSiteIds(
    requests: Array<{ siteId?: string; cicSiteId?: number }>,
  ): Promise<Array<{ id: string; siteId?: string; cicSiteId?: number }>> {
    if (!Array.isArray(requests) || requests.length === 0) {
      return [];
    }

    const uniqueSiteIds = [
      ...new Set(requests.map((req) => req.siteId).filter((id): id is string => id !== undefined)),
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

    const [sitesBySiteId, sitesByCicSiteId] = await Promise.all([
      uniqueSiteIds.length > 0 ? this.findManyBySiteIds(uniqueSiteIds) : Promise.resolve([]),
      uniqueCicSiteIds.length > 0
        ? this.findManyByCicSiteIds(uniqueCicSiteIds)
        : Promise.resolve([]),
    ]);

    const siteIdMap = new Map<string, Company>();
    const cicSiteIdMap = new Map<number, Company>();

    sitesBySiteId.forEach((site) => {
      if (site.siteId) {
        siteIdMap.set(site.siteId, site);
      }
      if (site.cicSiteId) {
        cicSiteIdMap.set(site.cicSiteId, site);
      }
    });

    sitesByCicSiteId.forEach((site) => {
      if (site.siteId) {
        siteIdMap.set(site.siteId, site);
      }
      if (site.cicSiteId) {
        cicSiteIdMap.set(site.cicSiteId, site);
      }
    });

    return requests.map((req) => {
      if (!req.siteId && !req.cicSiteId) {
        throw new BadRequestException('Either siteId or cicSiteId is required');
      }

      let site: Company | undefined;

      if (req.siteId) {
        site = siteIdMap.get(req.siteId);
        if (!site) {
          throw new UnauthorizedException(`No permission to insert to siteId: '${req.siteId}'.`);
        }
      } else if (req.cicSiteId) {
        site = cicSiteIdMap.get(req.cicSiteId);
        if (!site) {
          throw new UnauthorizedException(
            `No permission to insert to cicSiteId: '${req.cicSiteId}'.`,
          );
        }
      }

      return {
        id: site!.id,
        siteId: site!.siteId,
        cicSiteId: site!.cicSiteId,
      };
    });
  }

  /**
   * Validate and resolve site data for users' sites
   * Resolves missing siteId or cicSiteId and validates that all siteIds are in the users' siteId list
   * @param items Array of objects with siteId and/or cicSiteId (both may be null/undefined)
   * @param userSiteIds Array of users' siteIds to validate against
   * @returns true if all data is valid, otherwise throws BadRequestException
   * @throws BadRequestException if any item cannot be resolved or cicSiteId is not in users' list
   */
  async isAllDataInsertForUsersSites(
    items: Array<{ siteId?: string; cicSiteId?: number }>,
    userSiteIds: string[],
  ): Promise<boolean> {
    const resolvedSites = await this.batchResolveSiteIds(items);
    const resolvedSiteIds = resolvedSites.map((site) => site.siteId);
    const invalidSiteIds = resolvedSiteIds.filter((id) => !userSiteIds.includes(id));
    if (invalidSiteIds.length > 0) {
      throw new BadRequestException(
        `No permission to insert data for siteId(s): ${invalidSiteIds.join(', ')}.`,
      );
    }
    return true;
  }

  async getAllSiteIds(): Promise<string[]> {
    const sites = await this.companyModel.findAll({
      attributes: ['siteId'],
      where: {
        siteId: { [Op.ne]: null },
      },
    });
    return sites.map((site) => site.siteId);
  }

  /**
   * Get vendor keys by siteId or cicSiteId
   * @param siteId Optional siteId (external service site identifier)
   * @param cicSiteId Optional cicSiteId (CIC Site ID)
   * @returns SiteSpVendorKey if found, null otherwise
   * @throws BadRequestException if neither siteId nor cicSiteId is provided
   */
  async getVendorKeysBySite(siteId?: string, cicSiteId?: number): Promise<SiteSpVendorKey | null> {
    if (!siteId && !cicSiteId) {
      throw new BadRequestException('Either siteId or cicSiteId is required');
    }
    const vendorKey = await this.siteSpVendorKeyModel.findOne({
      where: { siteId: siteId },
    });

    return vendorKey;
  }

  /**
   * Get last synced at timestamp for a given sync type key
   * @param siteId Site ID
   * @param key Sync type key (e.g. measurements, alerts, ai-monitoring.devices)
   * @returns Date if key exists, null otherwise
   */
  async getLastSyncedAtForType(siteId: string, key: string): Promise<Date | null> {
    const row = await this.siteSpVendorSyncStateModel.findOne({
      where: { siteId, syncKey: key },
    });
    return row?.lastSyncedAt ?? null;
  }

  /**
   * Update last synced at timestamp for a given sync type key (upsert by siteId + key)
   * @param siteId Site ID
   * @param key Sync type key
   * @param date Timestamp to store
   */
  async updateLastSyncedAtForType(siteId: string, key: string, date: Date): Promise<void> {
    const [row] = await this.siteSpVendorSyncStateModel.findOrCreate({
      where: { siteId, syncKey: key },
      defaults: { siteId, syncKey: key, lastSyncedAt: date },
    });
    if (row.lastSyncedAt.getTime() !== date.getTime()) {
      row.lastSyncedAt = date;
      await row.save();
    }
  }

  /**
   * Get all last-synced timestamps for a site (for API response lastSyncedAtByType)
   * @param siteId Site ID
   * @returns Record of syncKey -> ISO date string
   */
  async getLastSyncedAtByTypeForSite(siteId: string): Promise<Record<string, string>> {
    const rows = await this.siteSpVendorSyncStateModel.findAll({
      where: { siteId },
    });
    const result: Record<string, string> = {};
    rows.forEach((row) => {
      result[row.syncKey] = row.lastSyncedAt.toISOString();
    });
    return result;
  }

  /**
   * Setup vendor API key for a company (upsert operation)
   * @param siteId Company siteId from req.user
   * @param cicSiteId Company cicSiteId from req.user
   * @param dto Vendor API key credentials
   * @returns Created or updated SiteSpVendorKey record
   */
  async setupVendorApiKey(
    siteId: string | undefined,
    cicSiteId: number | undefined,
    dto: SetupVendorApiKeyDto,
  ): Promise<SiteSpVendorKey> {
    if (!siteId && !cicSiteId) {
      throw new BadRequestException('Either siteId or cicSiteId is required');
    }
    const [vendorKey, created] = await this.siteSpVendorKeyModel.findOrCreate({
      where: { siteId },
      defaults: {
        siteId,
        clientId: dto.clientId,
        clientSecret: dto.clientSecret,
        oauth2Url: dto.oauth2Url,
        baseUrl: dto.baseUrl,
      },
    });

    if (!created) {
      vendorKey.clientId = dto.clientId;
      vendorKey.clientSecret = dto.clientSecret;
      vendorKey.oauth2Url = dto.oauth2Url;
      vendorKey.baseUrl = dto.baseUrl;
      await vendorKey.save();
    }

    return vendorKey;
  }

  /**
   * Get company with settings and vendor API key
   * @param siteId Company siteId from req.user
   * @param cicSiteId Company cicSiteId from req.user
   * @returns Company with settings and vendor key
   */
  async findOneWithSettingsAndVendorKey(
    siteId: string | undefined,
    cicSiteId: number | undefined,
  ): Promise<{
    company: Company;
    settings: CompanySetting[];
    vendorKey: SiteSpVendorKey | null;
  }> {
    if (!siteId && !cicSiteId) {
      throw new BadRequestException('Either siteId or cicSiteId is required');
    }

    let company: Company | null = null;

    if (siteId) {
      company = await this.companyModel.findOne({
        where: { siteId },
      });
    }

    if (!company && cicSiteId) {
      company = await this.companyModel.findOne({
        where: { cicSiteId },
      });
    }

    if (!company) {
      throw new NotFoundException(
        `Company not found with siteId: ${siteId || 'N/A'} or cicSiteId: ${cicSiteId || 'N/A'}`,
      );
    }

    const companyCode = (company as any).company_code || company.siteId;

    const [settings, vendorKey] = await Promise.all([
      this.companySettingModel.findAll({
        where: { company_id: company.id },
      }),
      companyCode
        ? this.siteSpVendorKeyModel.findOne({
            where: { siteId: companyCode },
          })
        : Promise.resolve(null),
    ]);

    return {
      company,
      settings,
      vendorKey,
    };
  }
}
