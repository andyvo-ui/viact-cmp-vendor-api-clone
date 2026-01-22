import { Injectable, BadRequestException, NotFoundException, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op, Sequelize } from 'sequelize';
import { MewpAlert } from 'src/database/models/mewp-alert.model';
import { PushMewpAlertDto } from '../dto/push.mewp-alert.dto';
import { UpdateAlertHandlingStatusDto } from 'src/common/dto/update.alert-handling-status.param.dto';
import { AlertStatus } from 'src/common/enums/alert-status.enum';
import { SitesService } from 'src/modules/sites/sites.service';
import { GetMewpAlertsDto } from '../dto/get-mewp-alerts.dto';
import { PaginationResponseDto } from 'src/common/dto/pagination.response.dto';
import { MewpAlertResponseDto } from '../dto/mewp-alert.response.dto';

/**
 * Service for managing MEWP SGD Alert data
 * API 24.1HW-SGD-001 Push MEWP SGD Alert
 * API 24.2HW-SGD-002 Push alert handling status
 */
@Injectable()
export class MewpAlertsService {
  private readonly logger = new Logger(MewpAlertsService.name);

  constructor(
    @InjectModel(MewpAlert)
    private alertModel: typeof MewpAlert,
    private sitesService: SitesService,
  ) { }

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
   * Batch create MEWP SGD alert records
   */
  async createBatch(alerts: PushMewpAlertDto[]): Promise<MewpAlert[]> {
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

    const resolvedAlerts = alerts.map((dto, index) => {
      return {
        siteId: resolvedSites[index].siteId,
        cicSiteId: resolvedSites[index].cicSiteId,
        deviceSn: dto.deviceSn,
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
   * Update handling status for multiple MEWP SGD alerts in batch
   */
  async updateHandlingStatus(alerts: UpdateAlertHandlingStatusDto[]): Promise<MewpAlert[]> {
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

    const results: MewpAlert[] = [];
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

  async findAll(
    query: GetMewpAlertsDto,
    userSiteId: string,
    userCicSiteId: number,
  ): Promise<PaginationResponseDto<MewpAlertResponseDto>> {
    const { page = 1, limit = 10, keyword, from, to, alertType, alertLevel, alertStatus } = query;
    const offset = (page - 1) * limit;

    const where: any = {};

    if (userSiteId) {
      where.siteId = userSiteId;
    } else if (userCicSiteId) {
      where.cicSiteId = userCicSiteId;
    } else {
      throw new BadRequestException('User must have siteId or cicSiteId');
    }

    if (keyword) {
      // escape special characters for LIKE clause
      const escapedKeyword = keyword.replace(/%/g, '\\%').replace(/_/g, '\\_');
      const sequelize = this.alertModel.sequelize;
      const escapedJsonKeyword = sequelize?.escape(`%${escapedKeyword}%`) || `'%${escapedKeyword.replace(/'/g, "''")}%'`;

      where[Op.or] = [
        { alertType: { [Op.like]: `%${keyword}%` } },
        { alertMessage: { [Op.like]: `%${keyword}%` } },
        { deviceSn: { [Op.like]: `%${keyword}%` } },
        { alertId: { [Op.like]: `%${keyword}%` } },
        Sequelize.literal(
          `JSON_SEARCH(alertMessage, 'one', ${escapedJsonKeyword}, NULL, '$.*') IS NOT NULL`,
        ),
        Sequelize.literal(
          `JSON_SEARCH(metadata, 'one', ${escapedJsonKeyword}, NULL, '$.*') IS NOT NULL`,
        ),
      ];
    }

    if (from || to) {
      where.alertTime = {};
      if (from) {
        where.alertTime[Op.gte] = new Date(from);
      }
      if (to) {
        where.alertTime[Op.lte] = new Date(to);
      }
    }

    if (alertType && alertType.length > 0) {
      where.alertType = alertType?.split(',').map((type) => type.trim()).filter((type) => type);
    }
    if (alertLevel && alertLevel.length > 0) {
      where.alertLevel = alertLevel?.split(',').map((level) => level.trim()).filter((level) => level);
    }
    if (alertStatus && alertStatus.length > 0) {
      where.alertStatus = alertStatus?.split(',').map((status) => status.trim()).filter((status) => status);
    }

    let order: any = [['alertTime', 'DESC']];
    if (query.sortBy) {
      const direction = query.sortOrder || 'DESC';
      order = [[query.sortBy, direction]];
    }

    const { rows, count } = await this.alertModel.findAndCountAll({
      where,
      limit,
      offset,
      order,
    });

    return {
      code: 10000,
      msg: 'success',
      data: {
        data: rows,
        total: count,
        page,
        limit,
        totalPages: Math.ceil(count / limit),
      },
    };
  }

  /**
   * Get all distinct alert types from MEWP alerts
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


