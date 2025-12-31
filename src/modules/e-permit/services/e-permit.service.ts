import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { EPermit } from 'src/database/models/e-permit.model';
import { SitesService } from '../../sites/sites.service';
import { UpsertEPermitDto } from '../dto/upsert-e-permit.dto';

/**
 * Service for managing E-Permit data
 */
@Injectable()
export class EPermitService {
  private readonly logger = new Logger(EPermitService.name);

  constructor(
    @InjectModel(EPermit)
    private readonly ePermitModel: typeof EPermit,
    private readonly sitesService: SitesService,
  ) {}

  /**
   * Batch upsert E-Permits using bulkCreate for better performance
   * Uses batch resolveOrganizationIds to minimize database queries
   * If epermitId exists for the same cicSiteId, it updates; otherwise, it inserts
   */
  async upsertEPermits(dtos: UpsertEPermitDto[]): Promise<void> {
    if (!Array.isArray(dtos) || dtos.length === 0) {
      throw new BadRequestException('Request body must be a non-empty array of e-permits');
    }

    this.logger.log(`Processing ${dtos.length} e-permit(s) for upsert`);

    // Batch resolve organization IDs to minimize database queries
    const resolvedSites = await this.sitesService.batchResolveSiteIds(
      dtos.map((dto) => ({ siteId: dto.siteId, cicSiteId: dto.cicSiteId })),
    );

    // Prepare the data for bulk upsert
    const resolvedDtos = dtos.map((dto, index) => {
      return {
        siteId: resolvedSites[index].siteId,
        cicSiteId: resolvedSites[index].cicSiteId,
        epermitId: dto.epermitId,
        epermitName: dto.epermitName,
        epermitUrl: dto.epermitUrl,
        status: dto.status,
        expirationTime: new Date(dto.expirationTime),
        createTime: new Date(dto.createTime),
      };
    });

    // Perform bulk upsert
    // If a record with the same cicSiteId and epermitId exists, update it; otherwise, insert
    await this.ePermitModel.bulkCreate(resolvedDtos, {
      updateOnDuplicate: ['epermitName', 'epermitUrl', 'status', 'expirationTime', 'createTime'],
    });

    this.logger.log(`Successfully processed ${dtos.length} e-permit(s)`);
  }

  /**
   * Find a single E-Permit by cicSiteId and epermitId
   */
  async findByEPermitId(cicSiteId: number, epermitId: string): Promise<EPermit | null> {
    return this.ePermitModel.findOne({ where: { cicSiteId, epermitId } });
  }

  /**
   * Find multiple E-Permits by cicSiteId
   */
  async findByCicSiteId(cicSiteId: number): Promise<EPermit[]> {
    return this.ePermitModel.findAll({ where: { cicSiteId } });
  }

  /**
   * Find E-Permits by status
   */
  async findByStatus(cicSiteId: number, status: number): Promise<EPermit[]> {
    return this.ePermitModel.findAll({ where: { cicSiteId, status } });
  }

  /**
   * Validate that an E-Permit exists
   */
  async validateEPermitExists(cicSiteId: number, epermitId: string): Promise<void> {
    const ePermit = await this.findByEPermitId(cicSiteId, epermitId);
    if (!ePermit) {
      throw new BadRequestException(
        `E-Permit with epermitId ${epermitId} does not exist for cicSiteId ${cicSiteId}`,
      );
    }
  }

  /**
   * Delete multiple E-Permits by their epermitIds
   */
  async deleteEPermits(
    epermitIds: string[],
    userSiteId: string,
    userCicSiteId: number,
  ): Promise<{ deletedCount: number }> {
    if (!Array.isArray(epermitIds) || epermitIds.length === 0) {
      throw new BadRequestException('At least one epermitId must be provided');
    }

    this.logger.log(`Deleting ${epermitIds.length} e-permit(s)`);

    console.log('userSiteId', userSiteId);
    console.log('userCicSiteId', userCicSiteId);
    console.log('epermitIds', epermitIds);

    const deletedCount = await this.ePermitModel.destroy({
      where: {
        epermitId: epermitIds,
        siteId: userSiteId,
      },
    });

    if (deletedCount === 0) {
      throw new BadRequestException(`E-Permit with epermitId ${epermitIds} does not exist`);
    }

    this.logger.log(`Successfully deleted ${deletedCount} e-permit(s)`);

    return { deletedCount };
  }
}
