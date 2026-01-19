import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op, Sequelize } from 'sequelize';
import { EPermitAlert } from 'src/database/models/e-permit-alert.model';
import { PushEPermitAlertDto } from '../dto/push-alert.dto';
import { UpdateAlertHandlingStatusDto } from 'src/common/dto/update.alert-handling-status.param.dto';
import { AlertStatus } from 'src/common/enums/alert-status.enum';
import { SitesService } from '../../sites/sites.service';
import { EPermitService } from './e-permit.service';
import { QueryEPermitAlertDto } from '../dto/query.e-permit-alert.param.dto';

/**
 * Service for managing E-Permit Alert data
 * API 20.3SW-PTW-003 Push alerts data
 * API 20.4SW-PTW-004 Push alert handling status
 */
@Injectable()
export class EPermitAlertsService {
  private readonly logger = new Logger(EPermitAlertsService.name);

  constructor(
    @InjectModel(EPermitAlert)
    private alertModel: typeof EPermitAlert,
    private sitesService: SitesService,
    private ePermitService: EPermitService,
  ) {}

  /**
   * Validate that all alertIds don't already exist in the database
   */
  private async validateAlertIds(alertIds: string[]): Promise<void> {
    const existingAlerts = await this.alertModel.findAll({
      where: { alertId: alertIds },
      attributes: ['alertId'],
    });

    if (existingAlerts.length > 0) {
      const existingAlertIds = existingAlerts.map((a) => a.alertId);
      throw new BadRequestException(
        `Alert(s) with alertId(s) ${existingAlertIds.join(', ')} already exist(s)`,
      );
    }
  }

  /**
   * Batch create alert records using bulkInsert for better performance
   * Uses batch resolveOrganizationIds to minimize database queries
   */
  async createBatch(alerts: PushEPermitAlertDto[]): Promise<EPermitAlert[]> {
    if (!Array.isArray(alerts) || alerts.length === 0) {
      throw new BadRequestException('Request body must be a non-empty array of alerts');
    }

    const uniqueAlertIds = [...new Set(alerts.map((dto) => dto.alertId))];

    if (uniqueAlertIds.length !== alerts.length) {
      throw new BadRequestException('Duplicate alertIds found in the batch');
    }

    await this.validateAlertIds(uniqueAlertIds);

    const resolvedSites = await this.sitesService.batchResolveSiteIds(
      alerts.map((dto) => ({ siteId: dto.siteId, cicSiteId: dto.cicSiteId })),
    );

    const epermitIdCicSiteIdPairs = alerts.map((dto, index) => ({
      epermitId: dto.epermitId,
      cicSiteId: resolvedSites[index].cicSiteId,
    }));
    if (epermitIdCicSiteIdPairs.length > 0) {
      await this.ePermitService.validateEPermitIds(epermitIdCicSiteIdPairs);
    }

    const resolvedAlerts = alerts.map((dto, index) => {
      return {
        siteId: resolvedSites[index].siteId,
        cicSiteId: resolvedSites[index].cicSiteId,
        epermitId: dto.epermitId,
        pushTime: new Date(dto.pushTime),
        alertId: dto.alertId,
        alertLevel: dto.alertLevel,
        alertTime: new Date(dto.alertTime),
        alertType: dto.alertType,
        alertMessage: dto.alertMessage,
        metadata: dto.metadata || null,
      };
    });

    return this.alertModel.bulkCreate(resolvedAlerts);
  }

  /**
   * Update handling status for multiple alerts in batch
   * API 20.4SW-PTW-004 Push alert handling status
   */
  async updateHandlingStatus(alerts: UpdateAlertHandlingStatusDto[]): Promise<EPermitAlert[]> {
    if (!Array.isArray(alerts) || alerts.length === 0) {
      throw new BadRequestException(
        'Request body must be a non-empty array of alert status updates',
      );
    }

    const alertIds = alerts.map((a) => a.alertId);

    const uniqueAlertIds = [...new Set(alertIds)];
    if (uniqueAlertIds.length !== alertIds.length) {
      throw new BadRequestException('Duplicate alertIds found in the batch');
    }

    const existingAlerts = await this.alertModel.findAll({
      where: { alertId: alertIds },
    });

    if (existingAlerts.length !== alertIds.length) {
      throw new BadRequestException(`Alert(s) with alertId(s): ${alertIds.join(', ')} not found`);
    }

    const results: EPermitAlert[] = [];
    for (const updateDto of alerts) {
      try {
        if (updateDto.alertStatus === AlertStatus.PROCESSED && !updateDto.handleTime) {
          throw new BadRequestException(
            `handleTime is required when alertStatus is 2 (Processed) for alertId: ${updateDto.alertId}`,
          );
        }

        const alert = existingAlerts.find((a) => a.alertId === updateDto.alertId);
        if (!alert) {
          throw new NotFoundException(`Alert with alertId ${updateDto.alertId} not found`);
        }

        alert.alertStatus = updateDto.alertStatus;
        if (updateDto.handleTime) {
          alert.handleTime = new Date(updateDto.handleTime);
        }
        await alert.save();

        results.push(alert);
      } catch (error) {
        this.logger.error(error);
      }
    }

    return results;
  }

  /**
   * Query alerts with site-based filtering, pagination, search, and multiple value filters
   * Filters by user's siteId or cicSiteId
   */
  async findAllCmp(
    query: QueryEPermitAlertDto,
    userSiteId?: string,
    userCicSiteId?: number,
  ): Promise<{
    data: EPermitAlert[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  }> {
    const { page = 1, pageSize = 20, ...filters } = query;
    const offset = (page - 1) * pageSize;

    const where: any = {};

    if (userSiteId) {
      where.siteId = userSiteId;
    } else if (userCicSiteId) {
      where.cicSiteId = userCicSiteId;
    } else {
      throw new BadRequestException('User must have siteId or cicSiteId');
    }

    if (filters.alertType) {
      const alertTypeValues = filters.alertType.split(',').map((type) => type.trim()).filter((type) => type);
      if (alertTypeValues.length === 1) {
        where.alertType = alertTypeValues[0];
      } else if (alertTypeValues.length > 1) {
        where.alertType = { [Op.in]: alertTypeValues };
      }
    }

    if (filters.keyword) {
      const keyword = filters.keyword.trim();
      if (keyword) {
        const escapedKeyword = keyword.replace(/%/g, '\\%').replace(/_/g, '\\_');
        const sequelize = this.alertModel.sequelize;
        const escapedJsonKeyword = sequelize?.escape(`%${escapedKeyword}%`) || `'%${escapedKeyword.replace(/'/g, "''")}%'`;
        where[Op.or] = [
          { alertId: { [Op.like]: `%${escapedKeyword}%` } },
          { epermitId: { [Op.like]: `%${escapedKeyword}%` } },
          { alertType: { [Op.like]: `%${escapedKeyword}%` } },
          Sequelize.literal(
            `JSON_SEARCH(alertMessage, 'one', ${escapedJsonKeyword}, NULL, '$.*') IS NOT NULL`,
          ),
        ];
      }
    }

    const { rows: data, count: total } = await this.alertModel.findAndCountAll({
      where,
      limit: pageSize,
      offset,
      order: [['alertTime', 'DESC']],
    });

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
   * Get all distinct alert types from e-permit alerts
   * Returns unique alertType values that exist in the database
   */
  async findAllAlertTypes(
    userSiteId?: string,
    userCicSiteId?: number,
  ): Promise<string[]> {
    const where: any = {};

    if (userSiteId) {
      where.siteId = userSiteId;
    } else if (userCicSiteId) {
      where.cicSiteId = userCicSiteId;
    } else {
      throw new BadRequestException('User must have siteId or cicSiteId');
    }

    const results = await this.alertModel.findAll({
      where,
      attributes: [
        [Sequelize.fn('DISTINCT', Sequelize.col('alertType')), 'alertType'],
      ],
      raw: true,
    });

    const alertTypes = results
      .map((result: any) => result.alertType)
      .filter((type: string | null | undefined) => type != null && type !== '')
      .sort();

    return alertTypes;
  }
}
