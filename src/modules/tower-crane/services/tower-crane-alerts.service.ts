import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op, Sequelize } from 'sequelize';
import { TowerCraneDeviceAlert } from 'src/database/models/tower-crane-alert.model';
import { PushTowerCraneAlertDto } from '../dto/push-ai-alert.dto';
import { PushAlertVideoDto } from '../dto/push-alert-video.dto';
import { UpdateAiAlertHandlingStatusDto } from '../dto/update-ai-alert-handling-status.dto';
import { QueryTowerCraneAlertDto } from '../dto/query.tower-crane-alert.param.dto';
import { OrganizationsService } from '../../organizations/organizations.service';
import { TowerCraneDevicesService } from './tower-crane-devices.service';
import { SitesService } from 'src/modules/sites/sites.service';
import { TowerCraneDevice } from 'src/database/models/tower-crane-device.model';

/**
 * Service for managing Tower Crane Device Alert data
 * Reuses the AI Monitoring alert model and DTOs but scoped to Tower Crane endpoints.
 */
@Injectable()
export class TowerCraneAlertsService {
  private readonly logger = new Logger(TowerCraneAlertsService.name);
  constructor(
    @InjectModel(TowerCraneDeviceAlert)
    private alertModel: typeof TowerCraneDeviceAlert,
    private organizationsService: OrganizationsService,
    private towerCraneDevicesService: TowerCraneDevicesService,
    private sitesService: SitesService,
  ) {}

  private async createSingleAlert(
    siteId: string | undefined,
    cicSiteId: number | undefined,
    deviceSn: string,
    pushTime: Date,
    alertId: string,
    alertType: string,
    alertLevel: number,
    alertMessage: any,
    alertTime: Date,
    metadata: any,
  ): Promise<TowerCraneDeviceAlert> {
    const alert = await this.alertModel.create({
      siteId,
      cicSiteId,
      deviceSn,
      pushTime,
      alertId,
      alertType,
      alertLevel,
      alertMessage,
      alertTime,
      metadata: metadata || null,
    });

    return alert;
  }

  async create(alertDto: PushTowerCraneAlertDto): Promise<TowerCraneDeviceAlert> {
    if (!alertDto.siteId && !alertDto.cicSiteId) {
      throw new BadRequestException('Either siteId or cicSiteId is required');
    }

    let finalSiteId: string | undefined = alertDto.siteId;
    let finalCicSiteId: number | undefined = alertDto.cicSiteId;

    if (alertDto.siteId) {
      try {
        await this.organizationsService.findOne(alertDto.siteId);
      } catch (error) {
        if (error instanceof NotFoundException) {
          throw new BadRequestException(
            `Invalid siteId: ${alertDto.siteId}. Please ensure the siteId exists in the organizations table.`,
          );
        }
        throw error;
      }
    }

    if (alertDto.cicSiteId) {
      try {
        const site = await this.sitesService.findByCicSiteId(alertDto.cicSiteId);
        if (!finalSiteId) {
          finalSiteId = site.siteId;
        }
      } catch (error) {
        if (error instanceof NotFoundException) {
          throw new BadRequestException(
            `Invalid cicSiteId: ${alertDto.cicSiteId}. Please ensure the cicSiteId exists in the companies table.`,
          );
        }
        throw error;
      }
    }

    const existingAlert = await this.alertModel.findOne({
      where: { alertId: alertDto.alertId },
    });
    if (existingAlert) {
      throw new BadRequestException(`Alert with alertId ${alertDto.alertId} already exists`);
    }

    const alert = await this.createSingleAlert(
      finalSiteId,
      finalCicSiteId,
      alertDto.deviceSn,
      new Date(alertDto.pushTime),
      alertDto.alertId,
      alertDto.alertType,
      alertDto.alertLevel,
      alertDto.alertMessage,
      new Date(alertDto.alertTime),
      alertDto.metadata,
    );

    return alert;
  }

  async createBatch(alerts: PushTowerCraneAlertDto[]): Promise<TowerCraneDeviceAlert[]> {
    console.log(alerts);
    if (!Array.isArray(alerts) || alerts.length === 0) {
      throw new BadRequestException('Request body must be a non-empty array of alerts');
    }

    const uniqueSiteIds = [
      ...new Set(alerts.map((dto) => dto.siteId).filter((id): id is string => id !== undefined)),
    ];

    const uniqueCicSiteIds = [
      ...new Set(
        alerts
          .map((dto) => dto.cicSiteId)
          .filter((id): id is number => id !== undefined && id !== null),
      ),
    ];

    const uniqueAlertIds = [...new Set(alerts.map((dto) => dto.alertId))];
    const uniqueDeviceSns = [...new Set(alerts.map((dto) => dto.deviceSn))];

    if (uniqueSiteIds.length > 0) {
      await this.sitesService.validateSiteIds(uniqueSiteIds);
    }

    if (uniqueCicSiteIds.length > 0) {
      await this.sitesService.validateCicSiteIds(uniqueCicSiteIds);
    }

    // Validate that all referenced Tower Crane devices exist
    if (uniqueDeviceSns.length > 0) {
      await this.validateDeviceSns(uniqueDeviceSns);
    }

    if (uniqueAlertIds.length !== alerts.length) {
      throw new BadRequestException('Duplicate alertIds found in the batch');
    }

    await this.validateAlertIds(uniqueAlertIds);

    const payload = alerts.map((alert) => ({
      ...alert,
      pushTime: new Date(alert.pushTime),
      alertTime: new Date(alert.alertTime),
    }));

    const results = await this.alertModel.bulkCreate(payload);
    return results;
  }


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
   * Validate that all deviceSns exist in the Tower Crane devices table.
   */
  private async validateDeviceSns(deviceSns: string[]): Promise<void> {
    const existingDevices = await this.towerCraneDevicesService.findManyByDeviceSn(deviceSns);
    const existingDeviceSnSet = new Set(existingDevices.map((d) => d.deviceSn));
    const missingDeviceSns = deviceSns.filter((sn) => !existingDeviceSnSet.has(sn));

    if (missingDeviceSns.length > 0) {
      throw new BadRequestException(
        `Tower Crane device(s) with deviceSn(s) ${missingDeviceSns.join(', ')} do not exist`,
      );
    }
  }

  async updateAlertVideo(videoDto: PushAlertVideoDto): Promise<TowerCraneDeviceAlert> {
    const alert = await this.alertModel.findOne({
      where: { alertId: videoDto.alertId },
    });

    if (!alert) {
      throw new NotFoundException(`Alert with alertId ${videoDto.alertId} not found`);
    }

    alert.videoUrl = videoDto.videoUrl;
    alert.videoUploadedAt = new Date(videoDto.pushTime);
    await alert.save();

    return alert;
  }

  async updateAlertsVideo(videoDtos: PushAlertVideoDto[]): Promise<TowerCraneDeviceAlert[]> {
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

    if (existingAlerts.length !== alertIds.length) {
      throw new BadRequestException('Alert(s) with alertId(s) not found');
    }

    const results: TowerCraneDeviceAlert[] = [];
    for (const videoDto of videoDtos) {
      const alert = await this.updateAlertVideo(videoDto);
      results.push(alert);
    }

    return results;
  }

  async updateHandlingStatus(alerts: UpdateAiAlertHandlingStatusDto[]): Promise<void> {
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

    for (const updateDto of alerts) {
      try {
        const alert = existingAlerts.find((a) => a.alertId === updateDto.alertId);
        alert.alertStatus = updateDto.alertStatus;
        alert.handleTime = new Date(updateDto.handleTime);
        await alert.save();
      } catch (error) {
        this.logger.error(error);
      }
    }
  }

  /**
   * Query alerts with site-based filtering and pagination
   * Filters by user's siteId or cicSiteId
   */
  async findAll(
    query: QueryTowerCraneAlertDto,
    userSiteId?: string,
    userCicSiteId?: number,
  ): Promise<{
    data: TowerCraneDeviceAlert[];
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

    if (filters.alertType !== undefined) {
      const alertTypeValues = filters.alertType.split(',').map((type) => type.trim()).filter((type) => type);
      if (alertTypeValues.length === 1) {
        where.alertType = alertTypeValues[0];
      } else if (alertTypeValues.length > 1) {
        where.alertType = { [Op.in]: alertTypeValues };
      }
    }

    if (filters.alertLevel !== undefined) {
      where.alertLevel = filters.alertLevel;
    }

    if (filters.alertStatus !== undefined) {
      const statusValues = filters.alertStatus
        .split(',')
        .map((status) => status.trim())
        .filter((status) => status)
        .map((status) => parseInt(status, 10))
        .filter((status) => !isNaN(status));
      if (statusValues.length === 1) {
        where.alertStatus = statusValues[0];
      } else if (statusValues.length > 1) {
        where.alertStatus = { [Op.in]: statusValues };
      }
    }

    if (filters.startDate || filters.endDate) {
      where.alertTime = {};
      if (filters.startDate) {
        where.alertTime[Op.gte] = new Date(filters.startDate);
      }
      if (filters.endDate) {
        where.alertTime[Op.lte] = new Date(filters.endDate);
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
          { deviceSn: { [Op.like]: `%${escapedKeyword}%` } },
          { alertType: { [Op.like]: `%${escapedKeyword}%` } },
          Sequelize.literal(
            `JSON_SEARCH(alertMessage, 'one', ${escapedJsonKeyword}, NULL, '$.*') IS NOT NULL`,
          ),
        ];
      }
    }

    const { rows: data, count: total } = await this.alertModel.findAndCountAll({
      where,
      include: [
        {
          model: TowerCraneDevice,
          as: 'device',
          attributes: ['id', 'deviceName'],
          required: false,
        },
      ],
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
   * Find a single alert by ID with site-based filtering
   */
  async findOne(
    id: number,
    userSiteId?: string,
    userCicSiteId?: number,
  ): Promise<TowerCraneDeviceAlert> {
    const where: any = { id };

    if (userSiteId) {
      where.siteId = userSiteId;
    } else if (userCicSiteId) {
      where.cicSiteId = userCicSiteId;
    } else {
      throw new BadRequestException('User must have siteId or cicSiteId');
    }

    const alert = await this.alertModel.findOne({ where });

    if (!alert) {
      throw new NotFoundException(`Alert with id ${id} not found`);
    }

    return alert;
  }

  /**
   * Get all distinct alert types from tower crane alerts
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
