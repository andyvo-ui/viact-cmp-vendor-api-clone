import { Injectable, BadRequestException, NotFoundException, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op, Sequelize } from 'sequelize';
import { UnifiedAlert } from 'src/database/models/unified-alert.model';
import { UnifiedDevice } from 'src/database/models/unified-device.model';
import { PushOtherAlertDto } from '../dto/push.other-alert.dto';
import { UpdateAlertHandlingStatusDto } from 'src/common/dto/update.alert-handling-status.param.dto';
import { QueryUnifiedAlertDto } from '../dto/query.unified-alert.param.dto';
import { AlertStatus } from 'src/common/enums/alert-status.enum';
import { SitesService } from 'src/modules/sites/sites.service';
import { UNIFIED_ALERT_SORT_FIELDS } from '../constants/unified-alert-sort-fields.constant';

/**
 * Service for managing generic alert data
 * Used for alerts that are not defined as specific alerts of any existing device
 */
@Injectable()
export class AlertsService {
  private readonly logger = new Logger(AlertsService.name);

  constructor(
    @InjectModel(UnifiedAlert)
    private alertModel: typeof UnifiedAlert,
    @InjectModel(UnifiedDevice)
    private unifiedDeviceModel: typeof UnifiedDevice,
    private sitesService: SitesService,
  ) {}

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
   * Batch create generic alert records
   */
  async createBatch(alerts: PushOtherAlertDto[]): Promise<UnifiedAlert[]> {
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
        pushTime: new Date(dto.pushAt),
        alertId: dto.alertId,
        alertLevel: dto.alertLevel,
        alertTime: new Date(dto.alertTime),
        alertMessage: dto.alertMessage,
        metadata: dto.metadata || null,
      };
    });

    return this.alertModel.bulkCreate(resolvedAlerts);
  }

  /**
   * Update handling status for multiple generic alerts in batch
   */
  async updateHandlingStatus(alerts: UpdateAlertHandlingStatusDto[]): Promise<UnifiedAlert[]> {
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

    const results: UnifiedAlert[] = [];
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
   * Get distinct alert types available for the user's site (for UI filter options)
   */
  async findDistinctAlertTypes(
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
    const rows = await this.alertModel.findAll({
      where,
      attributes: ['alertType'],
      group: ['alertType'],
      raw: true,
    });
    const types = (rows as { alertType: string }[])
      .map((r) => r.alertType)
      .filter((t): t is string => t != null && t !== '');
    return types.sort((a, b) => a.localeCompare(b));
  }

  /**
   * Query alerts with site-based filtering and pagination
   * Filters by user's siteId or cicSiteId
   */
  async findAll(
    query: QueryUnifiedAlertDto,
    userSiteId?: string,
    userCicSiteId?: number,
  ): Promise<{
    data: UnifiedAlert[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  }> {
    const { page = 1, pageSize = 20, from, to, keyword, sortBy, sortOrder, ...filters } = query;
    const offset = (page - 1) * pageSize;

    const where: any = {};

    if (userSiteId) {
      where.siteId = userSiteId;
    } else if (userCicSiteId) {
      where.cicSiteId = userCicSiteId;
    } else {
      throw new BadRequestException('User must have siteId or cicSiteId');
    }

    if (filters.deviceSn) {
      const deviceSnValues = filters.deviceSn.split(',').map((sn) => sn.trim()).filter((sn) => sn);
      if (deviceSnValues.length === 1) {
        where.deviceSn = deviceSnValues[0];
      } else if (deviceSnValues.length > 1) {
        where.deviceSn = { [Op.in]: deviceSnValues };
      }
    }

    if (filters.alertId) {
      where.alertId = filters.alertId;
    }

    if (filters.alertType) {
      const alertTypeValues = filters.alertType.split(',').map((t) => t.trim()).filter((t) => t);
      if (alertTypeValues.length === 1) {
        where.alertType = alertTypeValues[0];
      } else if (alertTypeValues.length > 1) {
        where.alertType = { [Op.in]: alertTypeValues };
      }
    }

    if (filters.alertLevel !== undefined) {
      where.alertLevel = filters.alertLevel;
    }

    if (filters.alertStatus) {
      const alertStatusValues = filters.alertStatus
        .split(',')
        .map((s) => parseInt(s.trim(), 10))
        .filter((s) => !isNaN(s));
      if (alertStatusValues.length === 1) {
        where.alertStatus = alertStatusValues[0];
      } else if (alertStatusValues.length > 1) {
        where.alertStatus = { [Op.in]: alertStatusValues };
      }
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

    if (keyword) {
      const escapedKeyword = keyword.replace(/%/g, '\\%').replace(/_/g, '\\_');
      const sequelize = this.alertModel.sequelize;
      const escapedJsonKeyword = sequelize?.escape(`%${escapedKeyword}%`) || `'%${escapedKeyword.replace(/'/g, "''")}%'`;
      where[Op.or] = [
        { alertId: { [Op.like]: `%${escapedKeyword}%` } },
        { deviceSn: { [Op.like]: `%${escapedKeyword}%` } },
        { alertType: { [Op.like]: `%${escapedKeyword}%` } },
        Sequelize.literal(
          `JSON_SEARCH(alertMessage, 'one', ${escapedJsonKeyword}, NULL, '$.*') IS NOT NULL`,
        ),
      ];
    }

    const finalSortBy = sortBy && (UNIFIED_ALERT_SORT_FIELDS as readonly string[]).includes(sortBy) ? sortBy : 'alertTime';
    const finalSortOrder = sortOrder || 'DESC';

    const { rows: data, count: total } = await this.alertModel.findAndCountAll({
      where,
      limit: pageSize,
      offset,
      order: [[finalSortBy, finalSortOrder]],
    });

    // Manually join device information if needed
    if (data.length > 0) {
      const deviceSns = [...new Set(data.map((alert) => alert.deviceSn))];
      const devices = await this.unifiedDeviceModel.findAll({
        where: {
          deviceSn: { [Op.in]: deviceSns },
          ...(userSiteId ? { siteId: userSiteId } : { cicSiteId: userCicSiteId }),
        },
        attributes: ['id', 'deviceName', 'deviceSn'],
      });

      const deviceMap = new Map(devices.map((d) => [d.deviceSn, d]));
      data.forEach((alert) => {
        const device = deviceMap.get(alert.deviceSn);
        if (device) {
          (alert as any).device = {
            id: device.id,
            deviceName: device.deviceName,
          };
        }
      });
    }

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
   * Find a single alert by ID with site-based filtering
   */
  async findOne(
    id: number,
    userSiteId?: string,
    userCicSiteId?: number,
  ): Promise<UnifiedAlert> {
    const where: any = { id };

    if (userSiteId) {
      where.siteId = userSiteId;
    } else if (userCicSiteId) {
      where.cicSiteId = userCicSiteId;
    } else {
      throw new BadRequestException('User must have siteId or cicSiteId');
    }

    const alert = await this.alertModel.findOne({ where });

    if (alert) {
      // Manually join device information if needed
      const device = await this.unifiedDeviceModel.findOne({
        where: {
          deviceSn: alert.deviceSn,
          ...(userSiteId ? { siteId: userSiteId } : { cicSiteId: userCicSiteId }),
        },
        attributes: ['id', 'deviceName'],
      });

      if (device) {
        (alert as any).device = {
          id: device.id,
          deviceName: device.deviceName,
        };
      }
    }

    if (!alert) {
      throw new NotFoundException(`Alert with id ${id} not found`);
    }

    return alert;
  }
}
