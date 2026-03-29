import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { Op, QueryTypes, Transaction, Sequelize } from 'sequelize';
import { GroupingUnit } from 'src/database/models/grouping-unit.model';
import { GroupingLevel } from 'src/database/models/grouping-level.model';
import { GroupingUnitCompany } from 'src/database/models/grouping-unit-company.model';
import { Company } from 'src/database/models/company.model';
import { Monitor } from 'src/database/models/monitor.model';
import { SmartMonitoringDevice as SmartWatch } from 'src/database/models/smart-monitoring-device.model';
import { GasDevice as GasMeterDevice } from 'src/database/models/gas-device.model';
import { DigitalTrackingDevice as Inventory } from 'src/database/models/digital-tracking-device.model';
import { LockKeyDevice as SmartLockDeviceInfo } from 'src/database/models/lock-key-device.model';
import { UnifiedAlert as UserNotification } from 'src/database/models/unified-alert.model';
import { CompaniesUsers as UsersCompanies } from 'src/database/models/companies-users.model';
import { CreateGroupingUnitDto } from './dtos/create-grouping-unit.dto';
import { UpdateGroupingUnitDto } from './dtos/update-grouping-unit.dto';
import { CreateGroupingLevelDto } from './dtos/create-grouping-level.dto';
import { UpdateGroupingLevelDto } from './dtos/update-grouping-level.dto';
import {
  GroupingUnitTreeResponseDto,
  GroupingUnitResponseDto,
} from './dtos/grouping-unit-response.dto';

type UnitWithRelations = GroupingUnit & {
  level?: GroupingLevel;
  companies?: Company[];
};

// Constants for safety limits
const MAX_HIERARCHY_DEPTH = parseInt(process.env.MAX_HIERARCHY_DEPTH || '100');
const MAX_ARRAY_INPUT_LENGTH = parseInt(
  process.env.MAX_ARRAY_INPUT_LENGTH || '1000',
);

@Injectable()
export class GroupingUnitService {
  private readonly logger = new Logger(GroupingUnitService.name);

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {}

  private get sequelize() {
    if (!GroupingUnit.sequelize) {
      throw new Error('Sequelize instance is not initialised');
    }

    return GroupingUnit.sequelize;
  }

  /**
   * Validate array input length to prevent DoS attacks
   */
  private validateArrayLength(arr: any[], fieldName = 'array'): void {
    if (arr.length > MAX_ARRAY_INPUT_LENGTH) {
      throw new BadRequestException(
        `${fieldName} exceeds maximum allowed length of ${MAX_ARRAY_INPUT_LENGTH}`,
      );
    }
  }

  /**
   * Get the root unit using a single CTE query instead of recursive calls
   * This is O(1) database call instead of O(depth) calls
   */
  private async getRootUnit(
    unit: GroupingUnit,
    transaction?: Transaction,
  ): Promise<GroupingUnit> {
    if (!unit.parent_id) {
      return unit;
    }

    try {
      const rows = (await this.sequelize.query<{
        id: string;
        name: string;
        parent_id: string | null;
        level_id: string;
        is_active: boolean;
      }>(
        `
        WITH RECURSIVE ancestors AS (
          SELECT id, name, parent_id, level_id, is_active, 0 as depth
          FROM grouping_units
          WHERE id = :unitId
        UNION ALL
          SELECT gu.id, gu.name, gu.parent_id, gu.level_id, gu.is_active, a.depth + 1
          FROM grouping_units gu
          INNER JOIN ancestors a ON gu.id = a.parent_id
          WHERE a.depth < :maxDepth
        )
        SELECT id, name, parent_id, level_id, is_active
        FROM ancestors
        WHERE parent_id IS NULL
        LIMIT 1;
        `,
        {
          replacements: { unitId: unit.id, maxDepth: MAX_HIERARCHY_DEPTH },
          transaction,
          type: QueryTypes.SELECT,
        },
      )) as {
        id: string;
        name: string;
        parent_id: string | null;
        level_id: string;
        is_active: boolean;
      }[];

      if (rows.length === 0) {
        // Circular reference detected or max depth reached
        return unit;
      }

      // Build a GroupingUnit-like object from the raw result
      const rootData = rows[0];
      return {
        id: rootData.id,
        name: rootData.name,
        parent_id: rootData.parent_id,
        level_id: rootData.level_id,
        is_active: rootData.is_active,
      } as GroupingUnit;
    } catch (error) {
      // Fallback to the original unit if query fails
      console.error('Error getting root unit:', error);
      return unit;
    }
  }

  private mapToResponseDto(
    unit: UnitWithRelations,
    rootId: string,
    hasChildren = false,
  ): GroupingUnitResponseDto {
    console.log('unit', unit);
    console.log('rootId', rootId);
    console.log('hasChildren', hasChildren);
    const companies = hasChildren ? undefined : unit.companies ?? [];
    console.log('companies', companies);
    //handle if companies is undefined
    if (companies === undefined) {
      return {
        id: unit.id,
        name: unit.name,
        root_id: rootId,
        parent_id: unit.parent_id ?? undefined,
        metadata: unit.metadata,
        sort_order: unit.level?.sort_order ?? 0,
        children: [],
        companies: [],
      };
    }
    return {
      id: unit.id,
      name: unit.name,
      root_id: rootId,
      parent_id: unit.parent_id ?? undefined,
      metadata: unit.metadata,
      sort_order: unit.level?.sort_order ?? 0,
      children: [],
      companies: companies.map((c) => ({
        id: c.id,
        name: c.name,
        company_code: c.company_code,
        status: undefined,
      })),
    };
  }

  /**
   * Sort hierarchy with depth protection to prevent stack overflow
   */
  private sortHierarchy(
    node: GroupingUnitResponseDto,
    compareFn: (
      a: GroupingUnitResponseDto,
      b: GroupingUnitResponseDto,
    ) => number,
    depth = 0,
  ): void {
    // Protect against infinite recursion
    if (depth > MAX_HIERARCHY_DEPTH) {
      console.warn('Max hierarchy depth reached in sortHierarchy');
      return;
    }

    if (!node.children || node.children.length === 0) {
      return;
    }

    node.children.sort(compareFn);

    for (const child of node.children) {
      this.sortHierarchy(child, compareFn, depth + 1);
    }
  }

  /**
   * Check if any child (or descendant) has non-empty companies
   * This only checks children, not the node itself
   */
  private hasChildrenWithNonEmptyCompanies(
    node: GroupingUnitResponseDto,
    companiesByUnitId: Map<string, Company[]>,
  ): boolean {
    if (!node.children || node.children.length === 0) {
      return false;
    }

    // Check if any child has companies
    for (const child of node.children) {
      const childCompanies = companiesByUnitId.get(child.id);
      if (childCompanies && childCompanies.length > 0) {
        return true;
      }

      // Recursively check descendants
      if (this.hasChildrenWithNonEmptyCompanies(child, companiesByUnitId)) {
        return true;
      }
    }

    return false;
  }

  /**
   * Recursively filter tree nodes to only include units that have accessible companies
   * or have descendants with accessible companies, or have no company links at all.
   * Returns true if the node should be kept, false if it should be removed.
   * Includes depth protection to prevent stack overflow.
   */
  private filterTreeByAccessibleCompanies(
    node: GroupingUnitResponseDto,
    companiesByUnitId: Map<string, Company[]>,
    unitsWithAnyCompanies: Set<string>,
    depth = 0,
  ): boolean {
    // Protect against infinite recursion
    if (depth > MAX_HIERARCHY_DEPTH) {
      console.warn(
        'Max hierarchy depth reached in filterTreeByAccessibleCompanies',
      );
      return false;
    }

    // First, recursively filter children
    if (node.children && node.children.length > 0) {
      node.children = node.children.filter((child) =>
        this.filterTreeByAccessibleCompanies(
          child,
          companiesByUnitId,
          unitsWithAnyCompanies,
          depth + 1,
        ),
      );
    }

    // Keep this node if:
    // 1. It has NO company links at all (never linked to any company)
    // 2. OR it has accessible companies
    // 3. OR it has children AND at least one child (after filtering) has non-empty companies
    const hasNoCompanyLinks = !unitsWithAnyCompanies.has(node.id);
    const hasAccessibleCompanies =
      (companiesByUnitId.get(node.id)?.length ?? 0) > 0;
    const hasChildren = (node.children?.length ?? 0) > 0;
    const hasChildrenWithCompanies =
      hasChildren &&
      this.hasChildrenWithNonEmptyCompanies(node, companiesByUnitId);

    return (
      hasNoCompanyLinks || hasAccessibleCompanies || hasChildrenWithCompanies
    );
  }

  private async getDescendantIds(
    unitId: string,
    transaction?: Transaction,
  ): Promise<string[]> {
    const rows = (await this.sequelize.query<{ id: string }>(
      `
        WITH RECURSIVE descendants AS (
          SELECT id, parent_id
          FROM grouping_units
          WHERE id = :unitId AND is_active = true
        UNION ALL
          SELECT gu.id, gu.parent_id
          FROM grouping_units gu
          INNER JOIN descendants d ON gu.parent_id = d.id
          WHERE gu.is_active = true
        )
        SELECT id FROM descendants;
      `,
      {
        replacements: { unitId },
        transaction,
        type: QueryTypes.SELECT,
      },
    )) as { id: string }[];

    const ids = rows.map((row) => row.id);
    if (!ids.includes(unitId)) {
      ids.push(unitId);
    }

    return Array.from(new Set(ids));
  }

  /**
   * Get the ancestor chain using a single CTE query instead of recursive calls
   * This is O(1) database call instead of O(depth) calls
   * Returns ancestors ordered from the unit to the root
   */
  private async getAncestorChain(
    unitId: string,
    options: { transaction?: Transaction; includeSelf?: boolean } = {},
  ): Promise<GroupingUnit[]> {
    const { transaction, includeSelf = true } = options;

    try {
      const rows = (await this.sequelize.query<{
        id: string;
        parent_id: string | null;
        level_id: string;
        name: string;
        depth: number;
      }>(
        `
        WITH RECURSIVE ancestors AS (
          SELECT id, parent_id, level_id, name, 0 as depth
          FROM grouping_units
          WHERE id = :unitId
        UNION ALL
          SELECT gu.id, gu.parent_id, gu.level_id, gu.name, a.depth + 1
          FROM grouping_units gu
          INNER JOIN ancestors a ON gu.id = a.parent_id
          WHERE a.depth < :maxDepth
        )
        SELECT id, parent_id, level_id, name, depth
        FROM ancestors
        ORDER BY depth ASC;
        `,
        {
          replacements: { unitId, maxDepth: MAX_HIERARCHY_DEPTH },
          transaction,
          type: QueryTypes.SELECT,
        },
      )) as {
        id: string;
        parent_id: string | null;
        level_id: string;
        name: string;
        depth: number;
      }[];

      // Filter based on includeSelf option
      const filteredRows = includeSelf
        ? rows
        : rows.filter((row) => row.id !== unitId);

      // Map to GroupingUnit-like objects
      return filteredRows.map(
        (row) =>
          ({
            id: row.id,
            parent_id: row.parent_id,
            level_id: row.level_id,
            name: row.name,
          } as GroupingUnit),
      );
    } catch (error) {
      console.error('Error getting ancestor chain:', error);
      return [];
    }
  }

  private async validateCompanyCodes(
    companyCodes: string[],
    transaction: Transaction,
  ): Promise<void> {
    if (!companyCodes.length) {
      return;
    }

    const companies = await Company.findAll({
      where: { siteId: companyCodes },
      attributes: ['siteId'],
      transaction,
    });

    const foundCodes = new Set(
      companies.map((company) => company.siteId),
    );

    for (const companyCode of companyCodes) {
      if (!foundCodes.has(companyCode)) {
        throw new NotFoundException(
          `Company with code ${companyCode} not found`,
        );
      }
    }
  }

  /**
   * Get the list of company codes that a user has access to.
   * If userEmail is not provided, returns null (no filtering).
   * If isSuperAdmin is true, returns null (no filtering - show all).
   * If user is not found in users_companies, returns empty array (no access).
   */
  async getUserAllowedCompanyCodes(
    userEmail?: string,
    isSuperAdmin?: boolean,
  ): Promise<string[] | null> {
    if (!userEmail) {
      return null; // No filtering when userEmail is not provided
    }

    // Super admin bypasses company filtering
    if (isSuperAdmin === true) {
      return null; // No filtering for super admin - show all companies
    }

    const userCompanies = await UsersCompanies.findAll({
      where: { email: userEmail },
      attributes: ['siteId'],
    });

    if (!userCompanies || userCompanies.length === 0) {
      return []; // User not in users_companies table, no access
    }

    // Extract unique company codes from user's company assignments
    console.log('userCompanies', userCompanies);
    const companyCodes = userCompanies.map((uc) => uc.siteId);
    return Array.from(new Set(companyCodes));
  }

  /**
   * Link a company to a unit and all its ancestors using bulk upsert
   * This is O(1) database operations instead of O(depth) operations
   */
  private async linkCompanyToHierarchy(
    unitId: string,
    companyCode: string,
    transaction: Transaction,
  ): Promise<void> {
    const ancestors = await this.getAncestorChain(unitId, {
      includeSelf: true,
      transaction,
    });

    if (ancestors.length === 0) {
      return;
    }

    // Use bulkCreate with ignoreDuplicates for efficient upsert
    const records = ancestors.map((ancestor) => ({
      grouping_unit_id: ancestor.id,
      siteId: companyCode,
    }));

    await GroupingUnitCompany.bulkCreate(records, {
      ignoreDuplicates: true,
      transaction,
    });
  }

  private async pruneCompanyLinksForAncestors(
    ancestorIds: string[],
    companyCode: string,
    transaction: Transaction,
  ): Promise<void> {
    if (ancestorIds.length === 0) {
      return;
    }

    // Step 1: Get all descendants for all ancestors in a single recursive query
    const descendantsQuery = (await this.sequelize.query<{
      ancestor_id: string;
      descendant_id: string;
    }>(
      `
      WITH RECURSIVE all_descendants AS (
        SELECT 
          id as ancestor_id,
          id as current_id
        FROM grouping_units
        WHERE id IN (:ancestorIds) AND is_active = true
        
        UNION ALL
        
        SELECT 
          ad.ancestor_id,
          gu.id as current_id
        FROM grouping_units gu
        INNER JOIN all_descendants ad ON gu.parent_id = ad.current_id
        WHERE gu.is_active = true
      )
      SELECT ancestor_id, current_id as descendant_id
      FROM all_descendants
      WHERE ancestor_id != current_id
      `,
      {
        replacements: { ancestorIds },
        transaction,
        type: QueryTypes.SELECT,
      },
    )) as { ancestor_id: string; descendant_id: string }[];

    // Build a map of ancestor -> descendant IDs (excluding self)
    const descendantsByAncestor = new Map<string, string[]>();
    for (const ancestorId of ancestorIds) {
      descendantsByAncestor.set(ancestorId, []);
    }
    for (const row of descendantsQuery) {
      descendantsByAncestor.get(row.ancestor_id)?.push(row.descendant_id);
    }

    // Collect all unique descendant IDs to check for links
    const allDescendantIds = new Set<string>();
    for (const descendants of descendantsByAncestor.values()) {
      for (const id of descendants) {
        allDescendantIds.add(id);
      }
    }

    // Step 2: Get all existing links for these descendants in a single query
    const existingLinks =
      allDescendantIds.size > 0
        ? await GroupingUnitCompany.findAll({
            where: {
              grouping_unit_id: Array.from(allDescendantIds),
              siteId: companyCode,
            },
            attributes: ['grouping_unit_id'],
            transaction,
          })
        : [];

    const unitsWithLinks = new Set(
      existingLinks.map((link) => link.grouping_unit_id),
    );

    // Step 3: Determine which ancestors to prune (no descendants have active links)
    const ancestorsToPrune: string[] = [];

    for (const ancestorId of ancestorIds) {
      const descendants = descendantsByAncestor.get(ancestorId) || [];

      if (descendants.length === 0) {
        // No descendants, prune this ancestor
        ancestorsToPrune.push(ancestorId);
        continue;
      }

      // Check if any descendant has a link
      const hasActiveLink = descendants.some((id) => unitsWithLinks.has(id));

      if (!hasActiveLink) {
        ancestorsToPrune.push(ancestorId);
      }
    }

    // Step 4: Bulk delete all ancestors that need pruning
    if (ancestorsToPrune.length > 0) {
      await GroupingUnitCompany.destroy({
        where: {
          grouping_unit_id: ancestorsToPrune,
          siteId: companyCode,
        },
        transaction,
      });
    }
  }

  private async unlinkCompanyFromHierarchy(
    unitId: string,
    companyCode: string,
    transaction: Transaction,
  ): Promise<void> {
    const ancestors = await this.getAncestorChain(unitId, {
      includeSelf: true,
      transaction,
    });

    if (ancestors.length === 0) {
      return;
    }

    await GroupingUnitCompany.destroy({
      where: {
        grouping_unit_id: unitId,
        siteId: companyCode,
      },
      transaction,
    });

    const ancestorIds = ancestors.slice(1).map((item) => item.id);
    await this.pruneCompanyLinksForAncestors(
      ancestorIds,
      companyCode,
      transaction,
    );
  }

  private async replaceUnitCompanies(
    unit: GroupingUnit,
    companyCodes: string[],
    transaction: Transaction,
  ): Promise<void> {
    const existingMappings = await GroupingUnitCompany.findAll({
      where: { grouping_unit_id: unit.id },
      transaction,
    });

    const existingCodes = new Set(
      existingMappings.map((mapping) => mapping.siteId),
    );
    const uniqueNextCodes = Array.from(new Set(companyCodes));

    const codesToAdd = uniqueNextCodes.filter(
      (code) => !existingCodes.has(code),
    );
    const codesToRemove = [...existingCodes].filter(
      (code) => !uniqueNextCodes.includes(code as string),
    );

    if (codesToAdd.length > 0) {
      await this.validateCompanyCodes(codesToAdd, transaction);

      for (const code of codesToAdd) {
        await this.linkCompanyToHierarchy(unit.id, code, transaction);
      }
    }

    for (const code of codesToRemove) {
      await this.unlinkCompanyFromHierarchy(
        unit.id,
        code as string,
        transaction,
      );
    }
  }

  private async relocateUnit(
    unit: GroupingUnit,
    newParentId: string | null | undefined,
    transaction: Transaction,
  ): Promise<void> {
    const existingCompanies = await GroupingUnitCompany.findAll({
      where: { grouping_unit_id: unit.id },
      transaction,
    });
    const companyCodes = existingCompanies.map((item) => item.siteId);

    const previousAncestors = await this.getAncestorChain(unit.id, {
      includeSelf: false,
      transaction,
    });
    const previousAncestorIds = previousAncestors.map((item) => item.id);

    if (newParentId) {
      if (newParentId === unit.id) {
        throw new BadRequestException('Cannot move unit to itself');
      }

      const newParent = await GroupingUnit.findByPk(newParentId, {
        include: [
          {
            model: GroupingLevel,
            as: 'level',
            attributes: ['sort_order'],
          },
        ],
        transaction,
      });

      if (!newParent) {
        throw new NotFoundException(
          `New parent unit with ID ${newParentId} not found`,
        );
      }

      const descendantIds = await this.getDescendantIds(unit.id, transaction);
      if (descendantIds.includes(newParentId)) {
        throw new BadRequestException('Cannot move unit to its descendant');
      }

      await unit.update({ parent_id: newParentId }, { transaction });
    } else {
      await unit.update({ parent_id: null }, { transaction });
    }

    if (companyCodes.length === 0) {
      return;
    }

    const nextAncestors = await this.getAncestorChain(unit.id, {
      includeSelf: false,
      transaction,
    });
    const nextAncestorIds = nextAncestors.map((item) => item.id);
    const removedAncestors = previousAncestorIds.filter(
      (id) => !nextAncestorIds.includes(id),
    );

    for (const code of companyCodes) {
      await this.linkCompanyToHierarchy(unit.id, code, transaction);
      if (removedAncestors.length > 0) {
        await this.pruneCompanyLinksForAncestors(
          removedAncestors,
          code,
          transaction,
        );
      }
    }
  }

  async createGroupingUnit(
    createDto: CreateGroupingUnitDto,
  ): Promise<GroupingUnit> {
    if (createDto.company_codes) {
      this.validateArrayLength(createDto.company_codes, 'company_codes');
    }

    return await this.sequelize.transaction(async (transaction) => {
      const level = await GroupingLevel.findByPk(createDto.level_id, {
        transaction,
      });

      if (!level) {
        throw new NotFoundException(
          `Grouping level with ID ${createDto.level_id} not found`,
        );
      }

      if (createDto.parent_id) {
        const parent = await GroupingUnit.findByPk(createDto.parent_id, {
          transaction,
        });

        if (!parent) {
          throw new NotFoundException(
            `Parent unit with ID ${createDto.parent_id} not found`,
          );
        }
      }

      const unit = await GroupingUnit.create(
        {
          name: createDto.name,
          code: createDto.code,
          level_id: createDto.level_id,
          parent_id: createDto.parent_id,
          metadata: createDto.metadata,
          is_active: true,
        },
        { transaction },
      );

      const companyCodes = createDto.company_codes
        ? Array.from(new Set(createDto.company_codes))
        : [];

      if (companyCodes.length > 0) {
        await this.validateCompanyCodes(companyCodes, transaction);

        for (const code of companyCodes) {
          await this.linkCompanyToHierarchy(unit.id, code, transaction);
        }
      }

      return await this.getGroupingUnitById(unit.id, transaction);
    });
  }

  async getGroupingUnitTree(
    unitId: string,
    userEmail?: string,
    isSuperAdmin?: boolean,
  ): Promise<GroupingUnitTreeResponseDto> {
    const allowedCompanyCodes = await this.getUserAllowedCompanyCodes(
      userEmail,
      isSuperAdmin,
    );
    const allowedCodesSet = allowedCompanyCodes
      ? new Set(allowedCompanyCodes)
      : null;

    const levelInclude = {
      model: GroupingLevel,
      as: 'level',
      attributes: ['id', 'sort_order'],
    };
    let targetUnit = await GroupingUnit.findByPk(unitId, {
      include: [levelInclude],
    });
    // Fallback: look up by code (used when grouping_unit_id stores the code field, not UUID)
    if (!targetUnit) {
      targetUnit = await GroupingUnit.findOne({
        where: { code: unitId },
        include: [levelInclude],
      });
    }

    if (!targetUnit) {
      throw new NotFoundException(`Grouping unit with ID ${unitId} not found`);
    }

    if (!targetUnit.is_active) {
      throw new BadRequestException('Requested unit is inactive');
    }

    const rootUnit = await this.getRootUnit(targetUnit);
    const descendantIds = await this.getDescendantIds(unitId);

    const units = await GroupingUnit.findAll({
      where: {
        id: descendantIds,
        is_active: true,
      },
      include: [
        {
          model: GroupingLevel,
          as: 'level',
        },
      ],
      order: [
        [{ model: GroupingLevel, as: 'level' }, 'sort_order', 'ASC'],
        ['name', 'ASC'],
      ],
    });

    const allGroupingUnitCompanies = await GroupingUnitCompany.findAll({
      where: { grouping_unit_id: descendantIds },
      include: [
        {
          model: Company,
          as: 'company',
          required: false,
          attributes: ['id', 'name', 'siteId'],
        },
      ],
    });

    // Track all units that have any company links (before access filtering)
    const unitsWithAnyCompanies = new Set<string>(
      allGroupingUnitCompanies.map((guc) => guc.grouping_unit_id),
    );

    const companiesByUnitId = new Map<string, Company[]>();
    for (const guc of allGroupingUnitCompanies) {
      if (guc.company) {
        // Filter by allowed company codes if user filtering is enabled
        if (allowedCodesSet && !allowedCodesSet.has(guc.company.siteId)) {
          continue;
        }
        if (!companiesByUnitId.has(guc.grouping_unit_id)) {
          companiesByUnitId.set(guc.grouping_unit_id, []);
        }
        companiesByUnitId.get(guc.grouping_unit_id)?.push(guc.company);
      }
    }

    const unitsWithChildren = new Set<string>();
    for (const unit of units) {
      if (unit.parent_id) {
        unitsWithChildren.add(unit.parent_id);
      }
    }

    const dtoMap = new Map<string, GroupingUnitResponseDto>();
    const roots: GroupingUnitResponseDto[] = [];

    for (const unit of units) {
      const unitWithCompanies = {
        ...unit.toJSON(),
        companies: companiesByUnitId.get(unit.id) || [],
      } as UnitWithRelations;
      const hasChildren = unitsWithChildren.has(unit.id);
      const dto = this.mapToResponseDto(
        unitWithCompanies,
        rootUnit.id,
        hasChildren,
      );
      dtoMap.set(unit.id, dto);
    }

    for (const unit of units) {
      const dto = dtoMap.get(unit.id);
      if (!dto) {
        continue;
      }

      if (unit.parent_id && dtoMap.has(unit.parent_id)) {
        const parent = dtoMap.get(unit.parent_id);
        parent?.children?.push(dto);
      } else if (unit.id === unitId || !unit.parent_id) {
        roots.push(dto);
      }
    }

    // Filter out units without accessible companies when user filtering is enabled
    // But keep units that have no company links at all
    let filteredRoots = roots;
    if (allowedCodesSet) {
      filteredRoots = roots.filter((root) =>
        this.filterTreeByAccessibleCompanies(
          root,
          companiesByUnitId,
          unitsWithAnyCompanies,
        ),
      );
    }

    // Count units after filtering
    const countUnitsInTree = (node: GroupingUnitResponseDto): number => {
      let count = 1;
      if (node.children) {
        for (const child of node.children) {
          count += countUnitsInTree(child);
        }
      }
      return count;
    };

    const totalCount = filteredRoots.reduce(
      (sum, root) => sum + countUnitsInTree(root),
      0,
    );

    const countByType = {
      unit: allowedCodesSet
        ? totalCount -
          filteredRoots.reduce((sum, root) => {
            const countWithCompanies = (
              node: GroupingUnitResponseDto,
            ): number => {
              let count =
                (companiesByUnitId.get(node.id)?.length ?? 0) > 0 ? 1 : 0;
              if (node.children) {
                for (const child of node.children) {
                  count += countWithCompanies(child);
                }
              }
              return count;
            };
            return sum + countWithCompanies(root);
          }, 0)
        : units.filter(
            (unit) =>
              !companiesByUnitId.get(unit.id) ||
              companiesByUnitId.get(unit.id)?.length === 0,
          ).length,
    };

    const rootUnitCompanies = await GroupingUnitCompany.findAll({
      where: { grouping_unit_id: unitId },
      include: [
        {
          model: Company,
          as: 'company',
          required: false,
          attributes: ['id', 'name', 'siteId'],
        },
      ],
    });

    const companies = rootUnitCompanies
      .filter((item) => {
        // Filter by allowed company codes if user filtering is enabled
        if (!allowedCodesSet) return true;
        return allowedCodesSet.has(item.siteId);
      })
      .map((item) =>
        item.company
          ? {
              id: item.company.id,
              name: item.company.name,
              company_code: item.company.siteId,
              status: undefined,
            }
          : {
              id: '',
              name: '',
              company_code: item.siteId,
            },
      );

    return {
      root: {
        id: rootUnit.id,
        name: rootUnit.name,
      },
      hierarchy: filteredRoots,
      companies,
      total_count: totalCount,
      count_by_type: countByType,
    };
  }

  async getGroupingUnitById(
    id: string,
    transaction?: Transaction,
  ): Promise<GroupingUnit> {
    const unit = await GroupingUnit.findByPk(id, {
      include: [
        {
          model: GroupingLevel,
          as: 'level',
        },
        {
          model: Company,
          as: 'companies',
          through: { attributes: [] },
          required: false,
          attributes: ['id', 'name', 'siteId'],
        },
        {
          model: GroupingUnit,
          as: 'parent',
          required: false,
          include: [
            {
              model: GroupingLevel,
              as: 'level',
            },
          ],
        },
        {
          model: GroupingUnit,
          as: 'children',
          required: false,
          include: [
            {
              model: GroupingLevel,
              as: 'level',
            },
            {
              model: Company,
              as: 'companies',
              through: { attributes: [] },
              required: false,
              attributes: ['id', 'name', 'siteId'],
            },
          ],
        },
      ],
      transaction,
    });

    if (!unit) {
      throw new NotFoundException(`Grouping unit with ID ${id} not found`);
    }

    return unit;
  }

  async updateGroupingUnit(
    id: string,
    updateDto: UpdateGroupingUnitDto,
  ): Promise<GroupingUnit> {
    if (updateDto.company_codes) {
      this.validateArrayLength(updateDto.company_codes, 'company_codes');
    }

    return await this.sequelize.transaction(async (transaction) => {
      const unit = await GroupingUnit.findByPk(id, { transaction });

      if (!unit) {
        throw new NotFoundException(`Grouping unit with ID ${id} not found`);
      }

      if (
        updateDto.parent_id !== undefined &&
        updateDto.parent_id !== unit.parent_id
      ) {
        await this.relocateUnit(unit, updateDto.parent_id, transaction);
      }

      if (updateDto.company_codes) {
        await this.replaceUnitCompanies(
          unit,
          updateDto.company_codes,
          transaction,
        );
      }

      const updateData: any = { ...updateDto };
      delete updateData.company_codes;
      delete updateData.parent_id;

      if (Object.keys(updateData).length > 0) {
        await unit.update(updateData, { transaction });
      }

      return await this.getGroupingUnitById(id, transaction);
    });
  }

  async deleteGroupingUnit(id: string): Promise<void> {
    await this.sequelize.transaction(async (transaction) => {
      const unit = await GroupingUnit.findByPk(id, { transaction });

      if (!unit) {
        throw new NotFoundException(`Grouping unit with ID ${id} not found`);
      }

      const children = await GroupingUnit.findAll({
        where: { parent_id: id, is_active: true },
        transaction,
      });

      if (children.length > 0) {
        throw new BadRequestException(
          'Cannot delete unit that has children. Please delete children first.',
        );
      }

      const mappings = await GroupingUnitCompany.findAll({
        where: { grouping_unit_id: id },
        transaction,
      });

      const uniqueCodes = Array.from(
        new Set(mappings.map((mapping) => mapping.siteId)),
      );

      for (const code of uniqueCodes as string[]) {
        await this.unlinkCompanyFromHierarchy(id, code, transaction);
      }

      await unit.destroy({ transaction });
    });
  }

  async moveGroupingUnit(
    id: string,
    newParentId?: string,
  ): Promise<GroupingUnit> {
    return await this.sequelize.transaction(async (transaction) => {
      const unit = await GroupingUnit.findByPk(id, { transaction });

      if (!unit) {
        throw new NotFoundException(`Grouping unit with ID ${id} not found`);
      }

      await this.relocateUnit(unit, newParentId ?? null, transaction);

      return await this.getGroupingUnitById(id, transaction);
    });
  }

  async addCompaniesToUnit(
    unitId: string,
    companyCodes: string[],
  ): Promise<GroupingUnit> {
    this.validateArrayLength(companyCodes, 'companyCodes');

    return await this.sequelize.transaction(async (transaction) => {
      const unit = await GroupingUnit.findByPk(unitId, { transaction });

      if (!unit) {
        throw new NotFoundException(
          `Grouping unit with ID ${unitId} not found`,
        );
      }

      const uniqueCodes = Array.from(new Set(companyCodes));
      if (uniqueCodes.length === 0) {
        return await this.getGroupingUnitById(unitId, transaction);
      }

      const existingMappings = await GroupingUnitCompany.findAll({
        where: { grouping_unit_id: unitId },
        transaction,
      });
      const existingCodes = new Set(
        existingMappings.map((mapping) => mapping.siteId),
      );

      const codesToAdd = uniqueCodes.filter((code) => !existingCodes.has(code));

      if (codesToAdd.length === 0) {
        return await this.getGroupingUnitById(unitId, transaction);
      }

      await this.validateCompanyCodes(codesToAdd, transaction);

      for (const code of codesToAdd) {
        await this.linkCompanyToHierarchy(unitId, code, transaction);
      }

      return await this.getGroupingUnitById(unitId, transaction);
    });
  }

  async removeCompanyFromUnit(
    unitId: string,
    companyCode: string,
  ): Promise<GroupingUnit> {
    if (!companyCode || companyCode.trim().length === 0) {
      throw new BadRequestException('companyCode is required');
    }

    return await this.sequelize.transaction(async (transaction) => {
      const unit = await GroupingUnit.findByPk(unitId, { transaction });

      if (!unit) {
        throw new NotFoundException(
          `Grouping unit with ID ${unitId} not found`,
        );
      }

      const existing = await GroupingUnitCompany.findOne({
        where: {
          grouping_unit_id: unitId,
          siteId: companyCode,
        },
        transaction,
      });

      if (!existing) {
        return await this.getGroupingUnitById(unitId, transaction);
      }

      await this.unlinkCompanyFromHierarchy(
        unitId,
        companyCode as string,
        transaction,
      );

      return await this.getGroupingUnitById(unitId, transaction);
    });
  }

  async getCompaniesByUnitId(
    unitId: string,
    userEmail?: string,
    isSuperAdmin?: boolean,
  ): Promise<Company[]> {
    const allowedCompanyCodes = await this.getUserAllowedCompanyCodes(
      userEmail,
      isSuperAdmin,
    );

    const allowedCodesSet = allowedCompanyCodes
      ? new Set(allowedCompanyCodes)
      : null;

    const unit = await GroupingUnit.findByPk(unitId);

    if (!unit) {
      throw new NotFoundException(`Grouping unit with ID ${unitId} not found`);
    }

    const groupingUnitCompanies = await GroupingUnitCompany.findAll({
      where: { grouping_unit_id: unitId },
      include: [
        {
          model: Company,
          required: false,
        },
      ],
    });

    return groupingUnitCompanies
      .map((item) => item.company)
      .filter((company): company is Company => {
        if (!company) return true;
        // Filter by allowed company codes if user filtering is enabled
        if (allowedCodesSet && !allowedCodesSet.has(company.siteId)) {
          return false;
        }
        return true;
      });
  }

  async getCompaniesNotInUnit(
    unitId: string,
    userEmail?: string,
    isSuperAdmin?: boolean,
  ): Promise<Company[]> {
    const allowedCompanyCodes = await this.getUserAllowedCompanyCodes(
      userEmail,
      isSuperAdmin,
    );
    const allowedCodesSet = allowedCompanyCodes
      ? new Set(allowedCompanyCodes)
      : null;

    const unit = await GroupingUnit.findByPk(unitId);

    if (!unit) {
      throw new NotFoundException(`Grouping unit with ID ${unitId} not found`);
    }

    const unitAssignments = await GroupingUnitCompany.findAll({
      where: { grouping_unit_id: unitId },
      attributes: ['siteId'],
    });

    const assignedCodes = new Set(
      unitAssignments.map((item) => item.siteId),
    );

    const allCompanies = await Company.findAll({
      attributes: ['id', 'name', 'siteId'],
    });

    return allCompanies.filter((company) => {
      // First check if company is not already assigned to the unit
      if (assignedCodes.has(company.siteId)) {
        return false;
      }
      // Then filter by allowed company codes if user filtering is enabled
      if (allowedCodesSet && !allowedCodesSet.has(company.siteId)) {
        return false;
      }
      return true;
    });
  }

  async getRootUnitById(unitId: string): Promise<GroupingUnit> {
    const levelInclude = { model: GroupingLevel, as: 'level' };
    let unit = await GroupingUnit.findByPk(unitId, { include: [levelInclude] });
    if (!unit) {
      unit = await GroupingUnit.findOne({ where: { code: unitId }, include: [levelInclude] });
    }

    if (!unit) {
      throw new NotFoundException(`Grouping unit with ID ${unitId} not found`);
    }

    if (!unit.is_active) {
      throw new BadRequestException('Requested unit is inactive');
    }

    const rootUnit = await this.getRootUnit(unit);

    // Fetch full root unit details
    return await this.getGroupingUnitById(rootUnit.id);
  }

  async getRootUnits(
    userEmail?: string,
    isSuperAdmin?: boolean,
  ): Promise<GroupingUnitResponseDto[]> {
    const allowedCompanyCodes = await this.getUserAllowedCompanyCodes(
      userEmail,
      isSuperAdmin,
    );
    const allowedCodesSet = allowedCompanyCodes
      ? new Set(allowedCompanyCodes)
      : null;

    const rootUnits = await GroupingUnit.findAll({
      where: { parent_id: null, is_active: true },
      include: [
        {
          model: GroupingLevel,
          as: 'level',
        },
        {
          model: Company,
          as: 'companies',
          through: { attributes: [] },
          required: false,
          attributes: ['id', 'name', 'siteId'],
        },
      ],
      order: [['name', 'ASC']],
    });

    const result: GroupingUnitResponseDto[] = [];

    for (const unit of rootUnits) {
      // Filter companies by allowed codes if user filtering is enabled
      const filteredCompanies = allowedCodesSet
        ? (unit as UnitWithRelations).companies?.filter((company) =>
            allowedCodesSet.has(company.siteId),
          ) || []
        : (unit as UnitWithRelations).companies || [];

      // Skip root units that have no accessible companies when filtering is enabled
      if (allowedCodesSet && filteredCompanies.length === 0) {
        continue;
      }

      const filteredUnit = {
        ...unit.toJSON(),
        companies: filteredCompanies,
      } as UnitWithRelations;

      result.push(this.mapToResponseDto(filteredUnit, unit.id));
    }

    return result;
  }

  async getLevels(): Promise<GroupingLevel[]> {
    return await GroupingLevel.findAll({
      order: [['sort_order', 'ASC']],
    });
  }

  async createLevel(dto: CreateGroupingLevelDto): Promise<GroupingLevel> {
    return this.sequelize.transaction(async (transaction) => {
      if (dto.insert_before_level_id && dto.insert_after_level_id) {
        throw new BadRequestException(
          'Provide either insert_before_level_id or insert_after_level_id, not both',
        );
      }

      let sortOrder: number;

      if (dto.insert_before_level_id) {
        const reference = await GroupingLevel.findByPk(
          dto.insert_before_level_id,
          { transaction },
        );

        if (!reference) {
          throw new NotFoundException(
            `Reference level with ID ${dto.insert_before_level_id} not found`,
          );
        }

        const referenceOrder = Number(reference.sort_order) || 0;
        sortOrder = referenceOrder;

        await GroupingLevel.increment('sort_order', {
          by: 1,
          where: {
            sort_order: {
              [Op.gte]: referenceOrder,
            },
          },
          transaction,
        });
      } else if (dto.insert_after_level_id) {
        const reference = await GroupingLevel.findByPk(
          dto.insert_after_level_id,
          { transaction },
        );

        if (!reference) {
          throw new NotFoundException(
            `Reference level with ID ${dto.insert_after_level_id} not found`,
          );
        }

        const referenceOrder = Number(reference.sort_order) || 0;
        sortOrder = referenceOrder + 1;

        await GroupingLevel.increment('sort_order', {
          by: 1,
          where: {
            sort_order: {
              [Op.gt]: referenceOrder,
            },
          },
          transaction,
        });
      } else {
        const maxSort = await GroupingLevel.max('sort_order', {
          transaction,
        });
        const numericMax =
          typeof maxSort === 'number'
            ? maxSort
            : maxSort !== null
            ? Number(maxSort)
            : -1;
        sortOrder = (Number.isFinite(numericMax) ? numericMax : -1) + 1;
      }

      const level = await GroupingLevel.create(
        {
          code: dto.code,
          name: dto.name,
          sort_order: sortOrder,
        },
        { transaction },
      );

      return level;
    });
  }

  async updateLevel(
    id: string,
    dto: UpdateGroupingLevelDto,
  ): Promise<GroupingLevel> {
    return this.sequelize.transaction(async (transaction) => {
      const level = await GroupingLevel.findByPk(id, { transaction });

      if (!level) {
        throw new NotFoundException(`Grouping level with ID ${id} not found`);
      }

      if (dto.position && !dto.target_level_id) {
        throw new BadRequestException(
          'target_level_id is required when specifying position',
        );
      }

      if (dto.target_level_id && dto.target_level_id === id) {
        throw new BadRequestException(
          'Cannot reposition a level relative to itself',
        );
      }

      const updates: Partial<GroupingLevel> = {};

      if (dto.name !== undefined) {
        updates.name = dto.name;
      }

      if (dto.code !== undefined) {
        updates.code = dto.code;
      }

      if (Object.keys(updates).length > 0) {
        await level.update(updates, { transaction });
      }

      if (dto.target_level_id) {
        const levels = await GroupingLevel.findAll({
          order: [['sort_order', 'ASC']],
          transaction,
        });

        const currentIndex = levels.findIndex((item) => item.id === id);

        if (currentIndex === -1) {
          throw new NotFoundException(`Grouping level with ID ${id} not found`);
        }

        const targetIndex = levels.findIndex(
          (item) => item.id === dto.target_level_id,
        );

        if (targetIndex === -1) {
          throw new NotFoundException(
            `Target level with ID ${dto.target_level_id} not found`,
          );
        }

        const levelRecord = levels.splice(currentIndex, 1)[0];
        const position = dto.position ?? 'after';
        let insertIndex = position === 'before' ? targetIndex : targetIndex + 1;

        if (insertIndex > levels.length) {
          insertIndex = levels.length;
        }

        levels.splice(insertIndex, 0, levelRecord);

        // Batch update using CASE statement for better performance
        const updateCases: string[] = [];
        const idsToUpdate: string[] = [];

        for (let index = 0; index < levels.length; index += 1) {
          const item = levels[index];
          if (item.sort_order !== index) {
            updateCases.push(`WHEN id = '${item.id}' THEN ${index}`);
            idsToUpdate.push(item.id);
          }
        }

        if (idsToUpdate.length > 0) {
          await this.sequelize.query(
            `
            UPDATE grouping_levels 
            SET sort_order = CASE ${updateCases.join(' ')} END,
                updated_at = NOW()
            WHERE id IN (:ids)
            `,
            {
              replacements: { ids: idsToUpdate },
              transaction,
            },
          );
        }

        await level.reload({ transaction });
      }

      return level;
    });
  }

  async deleteLevel(id: string): Promise<void> {
    await this.sequelize.transaction(async (transaction) => {
      const level = await GroupingLevel.findByPk(id, { transaction });

      if (!level) {
        throw new NotFoundException(`Grouping level with ID ${id} not found`);
      }

      const unitCount = await GroupingUnit.count({
        where: { level_id: id },
        transaction,
      });

      if (unitCount > 0) {
        throw new BadRequestException(
          'Cannot delete a level while units are still assigned to it',
        );
      }

      const sortOrder = Number(level.sort_order) || 0;

      await level.destroy({ transaction });

      await GroupingLevel.increment('sort_order', {
        by: -1,
        where: {
          sort_order: {
            [Op.gt]: sortOrder,
          },
        },
        transaction,
      });
    });
  }

  private async fetchStatsByCompanyCodes(
    companyCodes: string[],
  ): Promise<{
    alertsMap: Map<string, number>;
    monitorsMap: Map<string, number>;
    smartWatchesMap: Map<string, number>;
    gasMetersMap: Map<string, number>;
    inventoriesMap: Map<string, number>;
    smartLocksMap: Map<string, number>;
  }> {
    const [
      alertsByCompany,
      monitorsByCompany,
      smartWatchesByCompany,
      gasMetersByCompany,
      inventoriesByCompany,
      smartLocksByCompany,
    ] = await Promise.all([
      UserNotification.findAll({
        where: {
          siteId: { [Op.in]: companyCodes },
          createdAt: {
            [Op.gte]: new Date(Date.now() - 24 * 60 * 60 * 1000),
          },
        },
        attributes: [
          ['siteId', 'siteId'],
          [Sequelize.fn('COUNT', Sequelize.col('id')), 'count'],
        ],
        group: ['siteId'],
        raw: true,
      }) as Promise<any[]>,
      Monitor.findAll({
        where: {
          company_code: { [Op.in]: companyCodes },
          is_video: {
            [Op.or]: [false, null],
          },
          is_drone_video: {
            [Op.or]: [false, null],
          },
        },
        attributes: [
          ['siteId', 'siteId'],
          [Sequelize.fn('COUNT', Sequelize.col('id')), 'count'],
        ],
        group: ['siteId'],
        raw: true,
      }) as Promise<any[]>,
      SmartWatch.findAll({
        where: {
          siteId: { [Op.in]: companyCodes },
        },
        attributes: [
          ['siteId', 'siteId'],
          [Sequelize.fn('COUNT', Sequelize.col('id')), 'count'],
        ],
        group: ['siteId'],
        raw: true,
      }) as Promise<any[]>,
      GasMeterDevice.findAll({
        where: {
          siteId: { [Op.in]: companyCodes },
        },
        attributes: [
          ['siteId', 'siteId'],
          [Sequelize.fn('COUNT', Sequelize.col('id')), 'count'],
        ],
        group: ['siteId'],
        raw: true,
      }) as Promise<any[]>,
      Inventory.findAll({
        where: {
          siteId: { [Op.in]: companyCodes },
        },
        attributes: [
          ['siteId', 'siteId'],
          [Sequelize.fn('COUNT', Sequelize.col('id')), 'count'],
        ],
        group: ['siteId'],
        raw: true,
      }) as Promise<any[]>,
      SmartLockDeviceInfo.findAll({
        where: {
          siteId: { [Op.in]: companyCodes },
        },
        attributes: [
          ['siteId', 'siteId'],
          [Sequelize.fn('COUNT', Sequelize.col('id')), 'count'],
        ],
        group: ['siteId'],
        raw: true,
      }) as Promise<any[]>,
    ]);

    const toMap = (items: any[]): Map<string, number> =>
      new Map(
        items.map((item) => [item.siteId, Number(item.count) || 0]),
      );

    return {
      alertsMap: toMap(alertsByCompany),
      monitorsMap: toMap(monitorsByCompany),
      smartWatchesMap: toMap(smartWatchesByCompany),
      gasMetersMap: toMap(gasMetersByCompany),
      inventoriesMap: toMap(inventoriesByCompany),
      smartLocksMap: toMap(smartLocksByCompany),
    };
  }

  private aggregateStatsForCompanyCodes(
    companyCodes: Iterable<string>,
    statsMaps: {
      alertsMap: Map<string, number>;
      monitorsMap: Map<string, number>;
      smartWatchesMap: Map<string, number>;
      gasMetersMap: Map<string, number>;
      inventoriesMap: Map<string, number>;
      smartLocksMap: Map<string, number>;
    },
  ): {
    total_alerts: number;
    total_devices: number;
    cameras: number;
    smart_watches: number;
    gas_meters: number;
    digital_tracking: number;
    smart_locks: number;
  } {
    let totalAlerts = 0;
    let cameras = 0;
    let smartWatches = 0;
    let gasMeters = 0;
    let digitalTracking = 0;
    let smartLocks = 0;

    for (const companyCode of companyCodes) {
      totalAlerts += statsMaps.alertsMap.get(companyCode) || 0;
      cameras += statsMaps.monitorsMap.get(companyCode) || 0;
      smartWatches += statsMaps.smartWatchesMap.get(companyCode) || 0;
      gasMeters += statsMaps.gasMetersMap.get(companyCode) || 0;
      digitalTracking += statsMaps.inventoriesMap.get(companyCode) || 0;
      smartLocks += statsMaps.smartLocksMap.get(companyCode) || 0;
    }

    const totalDevices =
      cameras + smartWatches + gasMeters + digitalTracking + smartLocks;

    return {
      total_alerts: totalAlerts,
      total_devices: totalDevices,
      cameras,
      smart_watches: smartWatches,
      gas_meters: gasMeters,
      digital_tracking: digitalTracking,
      smart_locks: smartLocks,
    };
  }

  private getEmptyStats(): {
    total_alerts: number;
    total_devices: number;
    cameras: number;
    smart_watches: number;
    gas_meters: number;
    digital_tracking: number;
    smart_locks: number;
  } {
    return {
      total_alerts: 0,
      total_devices: 0,
      cameras: 0,
      smart_watches: 0,
      gas_meters: 0,
      digital_tracking: 0,
      smart_locks: 0,
    };
  }

  async getUnitStats(
    unitId: string,
    userEmail?: string,
    isSuperAdmin?: boolean,
  ): Promise<
    Map<
      string,
      {
        total_alerts: number;
        total_devices: number;
        cameras: number;
        smart_watches: number;
        gas_meters: number;
        digital_tracking: number;
        smart_locks: number;
      }
    >
  > {
    const allowedCompanyCodes = await this.getUserAllowedCompanyCodes(
      userEmail,
      isSuperAdmin,
    );
    const allowedCodesSet = allowedCompanyCodes
      ? new Set(allowedCompanyCodes)
      : null;

    const targetUnit = await GroupingUnit.findByPk(unitId);

    if (!targetUnit) {
      throw new NotFoundException(`Grouping unit with ID ${unitId} not found`);
    }

    if (!targetUnit.is_active) {
      throw new BadRequestException('Requested unit is inactive');
    }

    const descendantIds = await this.getDescendantIds(unitId);

    const allGroupingUnitCompanies = await GroupingUnitCompany.findAll({
      where: { grouping_unit_id: descendantIds },
      attributes: ['grouping_unit_id', 'siteId'],
    });

    const companiesByUnitId = new Map<string, Set<string>>();
    for (const guc of allGroupingUnitCompanies) {
      // Filter by allowed company codes if user filtering is enabled
      if (allowedCodesSet && !allowedCodesSet.has(guc.siteId)) {
        continue;
      }
      if (!companiesByUnitId.has(guc.grouping_unit_id)) {
        companiesByUnitId.set(guc.grouping_unit_id, new Set());
      }
      companiesByUnitId.get(guc.grouping_unit_id)?.add(guc.siteId);
    }

    // Get filtered company codes
    const allCompanyCodes: string[] = Array.from(
      new Set(
        allGroupingUnitCompanies
          .filter(
            (guc) => !allowedCodesSet || allowedCodesSet.has(guc.siteId),
          )
          .map((guc) => guc.siteId),
      ),
    );

    const result = new Map<
      string,
      {
        total_alerts: number;
        total_devices: number;
        cameras: number;
        smart_watches: number;
        gas_meters: number;
        digital_tracking: number;
        smart_locks: number;
      }
    >();

    if (allCompanyCodes.length === 0) {
      for (const id of descendantIds) {
        result.set(id, this.getEmptyStats());
      }
      return result;
    }

    const statsMaps = await this.fetchStatsByCompanyCodes(allCompanyCodes);

    for (const id of descendantIds) {
      const companyCodes = companiesByUnitId.get(id) || new Set<string>();
      result.set(
        id,
        this.aggregateStatsForCompanyCodes(companyCodes, statsMaps),
      );
    }

    return result;
  }

  async getSingleUnitStats(
    unitId: string,
    userEmail?: string,
    isSuperAdmin?: boolean,
  ): Promise<{
    total_alerts: number;
    total_devices: number;
    cameras: number;
    smart_watches: number;
    gas_meters: number;
    digital_tracking: number;
    smart_locks: number;
  }> {
    const allowedCompanyCodes = await this.getUserAllowedCompanyCodes(
      userEmail,
      isSuperAdmin,
    );
    const allowedCodesSet = allowedCompanyCodes
      ? new Set(allowedCompanyCodes)
      : null;

    const targetUnit = await GroupingUnit.findByPk(unitId);

    if (!targetUnit) {
      throw new NotFoundException(`Grouping unit with ID ${unitId} not found`);
    }

    if (!targetUnit.is_active) {
      throw new BadRequestException('Requested unit is inactive');
    }

    const groupingUnitCompanies = await GroupingUnitCompany.findAll({
      where: { grouping_unit_id: unitId },
      attributes: ['siteId'],
    });

    // Filter by allowed company codes if user filtering is enabled
    const companyCodes: string[] = Array.from(
      new Set(
        groupingUnitCompanies
          .filter(
            (guc) => !allowedCodesSet || allowedCodesSet.has(guc.siteId),
          )
          .map((guc) => guc.siteId),
      ),
    );

    if (companyCodes.length === 0) {
      return this.getEmptyStats();
    }

    const statsMaps = await this.fetchStatsByCompanyCodes(companyCodes);
    return this.aggregateStatsForCompanyCodes(companyCodes, statsMaps);
  }

  async switchCompany(
    username: string,
    token: string,
    companyCode?: string,
    groupingUnitId?: string,
    currentCompanyCode?: string,
  ): Promise<any> {
    const umsUrl = this.configService.get<string>('CMP_UMS_URL');
    if (!umsUrl) throw new Error('UMS URL is not configured');

    let resolvedCompanyCode = companyCode;

    if (groupingUnitId) {
      const guc = await GroupingUnitCompany.findOne({
        where: { grouping_unit_id: groupingUnitId },
      });
      resolvedCompanyCode = guc?.siteId || companyCode || currentCompanyCode;
    }

    const serverSecret =
      this.configService.get<string>('UMS_SERVER_JWT_SECRET') ||
      this.configService.get<string>('JWT_SECRET') ||
      'changeme';

    await firstValueFrom(
      this.httpService.put(
        `${umsUrl}/api/v2/internal/users/${username}`,
        {
          company_code: resolvedCompanyCode,
          grouping_unit_id: groupingUnitId ?? null,
        },
        { headers: { authorization: `Bearer ${serverSecret}` } },
      ),
    );

    return this.fetchProfileWithGroupingUnit(token);
  }

  async fetchProfileWithGroupingUnit(token: string, projectId?: string) {
    const umsUrl = this.configService.get<string>('CMP_UMS_URL');
    if (!umsUrl) {
      throw new Error('UMS URL is not configured');
    }

    const headers: any = {
      Authorization: `Bearer ${token}`,
    };
    if (projectId) {
      headers['x_project_id_x'] = projectId;
    }

    try {
      const { data } = await firstValueFrom(
        this.httpService.get(`${umsUrl}/api/v2/profile/grouping-unit`, {
          headers,
        }),
      );
      console.log('data', data);
      return data;
    } catch (error) {
      this.logger.error(
        `Fetch profile with grouping unit error: ${error.message}`,
      );
      throw error;
    }
  }

  async getFeatureFlags(unitId: string, keys: string[]): Promise<Record<string, boolean>> {
    if (!keys.length) {
      throw new BadRequestException('keys query parameter is required');
    }
    if (keys.length > 50) {
      throw new BadRequestException('keys exceeds maximum allowed length of 50');
    }

    const rows = (await this.sequelize.query(
      `
      SELECT cs.\`key\`,
             MAX(CASE WHEN cs.value = '"true"' OR cs.value = 'true' THEN 1 ELSE 0 END) AS enabled
      FROM company_settings cs
      JOIN companies c ON c.id = cs.company_id
      JOIN grouping_unit_companies guc ON guc.company_code = c.company_code
      WHERE guc.grouping_unit_id = :unitId
        AND cs.\`key\` IN (:keys)
      GROUP BY cs.\`key\`
      `,
      {
        replacements: { unitId, keys },
        type: QueryTypes.SELECT,
      },
    )) as { key: string; enabled: number }[];

    const result: Record<string, boolean> = {};
    for (const k of keys) {
      result[k] = false;
    }
    for (const row of rows) {
      result[row.key] = row.enabled === 1;
    }
    return result;
  }
}
