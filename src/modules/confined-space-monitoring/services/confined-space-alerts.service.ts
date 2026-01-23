import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op, Sequelize } from 'sequelize';
import { ConfinedSpaceAlert } from 'src/database/models/confined-space-alert.model';
import { ConfinedSpaceDevice } from 'src/database/models/confined-space-device.model';
import { PushAlertDto } from '../dto/push.alert.param.dto';
import { PushAlertVideoDto } from '../dto/push.alert-video.param.dto';
import { UpdateAlertHandlingStatusDto } from 'src/common/dto/update.alert-handling-status.param.dto';
import { AlertStatus } from 'src/common/enums/alert-status.enum';
import { SitesService } from '../../sites/sites.service';
import { ConfinedSpaceDevicesService } from './confined-space-devices.service';
import { QueryConfinedSpaceAlertDto } from '../dto/query.confined-space-alert.param.dto';

export const validSortFields = ['alertId', 'alertTime', 'createdAt', 'alertLevel', 'pushTime', 'alertType', 'alertStatus', 'alertNum', 'deviceSn'];

/**
 * Service for managing Confined Space Device Alert data
 * API 18.3HW-GD-003 Push alerts data
 */
@Injectable()
export class ConfinedSpaceAlertsService {
  private readonly logger = new Logger(ConfinedSpaceAlertsService.name);

  constructor(
    @InjectModel(ConfinedSpaceAlert)
    private alertModel: typeof ConfinedSpaceAlert,
    private sitesService: SitesService,
    private confinedSpaceDevicesService: ConfinedSpaceDevicesService,
  ) { }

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
  async createBatch(alerts: PushAlertDto[]): Promise<ConfinedSpaceAlert[]> {
    if (!Array.isArray(alerts) || alerts.length === 0) {
      throw new BadRequestException('Request body must be a non-empty array of alerts');
    }

    const uniqueAlertIds = [...new Set(alerts.map((dto) => dto.alertId))];

    if (uniqueAlertIds.length !== alerts.length) {
      throw new BadRequestException('Duplicate alertIds found in the batch');
    }

    await this.validateAlertIds(uniqueAlertIds);

    const uniqueDeviceSns = [...new Set(alerts.map((dto) => dto.deviceSn))];
    if (uniqueDeviceSns.length > 0) {
      await this.confinedSpaceDevicesService.validateDeviceSns(uniqueDeviceSns);
    }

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
        alertType: dto.alertType,
        alertMessage: dto.alertMessage,
        alertTime: new Date(dto.alertTime),
        alertNum: dto.alertNum,
        thresholdMax: dto.thresholdMax,
        thresholdMin: dto.thresholdMin,
        bioStatus: dto.bioStatus,
        sosFlag: dto.sosFlag,
        metadata: dto.metadata || null,
      };
    });

    return this.alertModel.bulkCreate(resolvedAlerts);
  }

  /**
   * Batch update alerts with video URLs using bulkInsert
   * API 18.4HW-GD-004 Push alert video data
   */
  async updateAlertsVideo(videoDtos: PushAlertVideoDto[]): Promise<ConfinedSpaceAlert[]> {
    if (!Array.isArray(videoDtos) || videoDtos.length === 0) {
      throw new BadRequestException('Request body must be a non-empty array of video data');
    }

    const alertIds = videoDtos.map((dto) => dto.alertId);

    const uniqueAlertIds = [...new Set(alertIds)];
    if (uniqueAlertIds.length !== alertIds.length) {
      throw new BadRequestException('Duplicate alertIds found in the batch');
    }

    const existingAlerts = await this.alertModel.findAll({
      where: { alertId: alertIds },
    });

    const existingAlertIds = new Set(existingAlerts.map((a) => a.alertId));
    const missingAlertIds = alertIds.filter((id) => !existingAlertIds.has(id));

    if (missingAlertIds.length > 0) {
      throw new BadRequestException(
        `Alert(s) with alertId(s) ${missingAlertIds.join(', ')} not found`,
      );
    }

    const results: ConfinedSpaceAlert[] = [];
    for (const videoDto of videoDtos) {
      const alert = existingAlerts.find((a) => a.alertId === videoDto.alertId);
      if (alert) {
        alert.videoUrl = videoDto.videoUrl;
        alert.videoUploadedAt = new Date(videoDto.pushTime);
        await alert.save();
        results.push(alert);
      }
    }

    return results;
  }

  /**
   * Update handling status for multiple alerts in batch
   * API 18.5HW-GD-005 Push alert handling status
   */
  async updateHandlingStatus(
    alerts: UpdateAlertHandlingStatusDto[],
  ): Promise<ConfinedSpaceAlert[]> {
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
      throw new BadRequestException('Alert(s) with alertId(s) not found');
    }

    const results: ConfinedSpaceAlert[] = [];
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
    query: QueryConfinedSpaceAlertDto,
    userSiteId?: string,
    userCicSiteId?: number,
  ): Promise<{
    data: ConfinedSpaceAlert[];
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

    if (filters.alertStatus !== undefined) {
      const alertStatusValues = filters.alertStatus.split(',').map((status) => status.trim()).filter((status) => status);
      if (alertStatusValues.length === 1) {
        where.alertStatus = Number(alertStatusValues[0]);
      } else if (alertStatusValues.length > 1) {
        where.alertStatus = { [Op.in]: alertStatusValues.map((status) => Number(status)) };
      }
    }

    if (filters.from || filters.to) {
      where.alertTime = {};
      if (filters.from) {
        where.alertTime[Op.gte] = new Date(filters.from);
      }
      if (filters.to) {
        where.alertTime[Op.lte] = new Date(filters.to);
      }
    }

    if (filters.keyword) {
      const keyword = filters.keyword.trim();
      if (keyword) {
        const escapedKeyword = keyword.replace(/%/g, '\\%').replace(/_/g, '\\_');
        where[Op.or] = [
          { alertId: { [Op.like]: `%${escapedKeyword}%` } },
          { deviceSn: { [Op.like]: `%${escapedKeyword}%` } },
          { alertType: { [Op.like]: `%${escapedKeyword}%` } },
        ];
      }
    }

    const order: any[] = [];
    if (filters.sortBy) {
      if (validSortFields.includes(filters.sortBy)) {
        const sortOrder = filters.sortOrder || 'DESC';
        order.push([filters.sortBy, sortOrder]);
      }
    }
    if (order.length === 0) {
      order.push(['alertTime', 'DESC']);
    }

    const { rows: data, count: total } = await this.alertModel.findAndCountAll({
      where,
      limit: pageSize,
      offset,
      order,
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
   * Get all distinct alert types from Confined Space alerts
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

  /**
   * Find a single alert by ID with site-based filtering
   */
  async findOneCmp(
    id: number,
    userSiteId?: string,
    userCicSiteId?: number,
  ): Promise<ConfinedSpaceAlert> {
    const where: any = { id };

    if (userSiteId) {
      where.siteId = userSiteId;
    } else if (userCicSiteId) {
      where.cicSiteId = userCicSiteId;
    } else {
      throw new BadRequestException('User must have siteId or cicSiteId');
    }

    const alert = await this.alertModel.findOne({
      where,
      include: [
        {
          model: ConfinedSpaceDevice,
          as: 'device',
          attributes: ['id', 'deviceName'],
          required: false,
        },
      ],
    });

    if (!alert) {
      throw new NotFoundException(`Alert with id ${id} not found`);
    }

    return alert;
  }
}
