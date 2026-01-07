import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
  Inject,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { ConfigService } from '@nestjs/config';
import { AiMonitoringDeviceAlert } from 'src/database/models/ai-monitoring-alert.model';
import { AiMonitoringDevice } from 'src/database/models/ai-monitoring-device.model';
import { PushAiAlertDto } from '../dto/push.ai-alert.param.dto';
import { PushAlertVideoDto } from '../dto/push.alert-video.param.dto';
import { UpdateAiAlertHandlingStatusDto } from '../dto/update.ai-alert-handling-status.param.dto';
import { QueryAiAlertDto } from '../dto/query.ai-alert.param.dto';
import { AlertStatus } from 'src/common/enums/alert-status.enum';
import { SitesService } from 'src/modules/sites/sites.service';
import { Op, Sequelize } from 'sequelize';
import { SpVendorService } from 'src/sp-vendor/sp-vendor.service';
import { GetSpVendorAlertsDto } from 'src/sp-vendor/dto/get-sp-vendor-alerts.param.dto';
import { SpVendorAlertsResponseDto, SpVendorAlertDto } from 'src/sp-vendor/dto/sp-vendor-alert.dto';
import {
  AI_MONITORING_MESSAGE_TYPES,
  QUEUE_MESSAGE_PATTERNS,
} from 'src/common/constants/message-patterns.constant';
import { IMessageBroker } from 'src/common/interfaces/message-broker.interface';

/**
 * Service for managing AI Monitoring Device Alert data
 * API 17.3HW-AC-003 Push alerts data
 */
@Injectable()
export class AiMonitoringAlertsService {
  private readonly logger = new Logger(AiMonitoringAlertsService.name);
  private readonly pageSize: number;
  constructor(
    @InjectModel(AiMonitoringDeviceAlert)
    private alertModel: typeof AiMonitoringDeviceAlert,
    private sitesService: SitesService,
    @Inject('MESSAGE_BROKER')
    private readonly messageBroker: IMessageBroker,
    private readonly configService: ConfigService,
  ) {
    this.pageSize = this.configService.get<number>('SP_PULL_PAGE_SIZE', 200);
  }

  /**
   * Batch create alert records
   * Validates all siteIds and cicSiteIds exist before processing
   * Processes multiple alerts sequentially
   */
  async createBatch(
    alerts: PushAiAlertDto[],
    userSiteId: string,
  ): Promise<AiMonitoringDeviceAlert[]> {
    if (!Array.isArray(alerts) || alerts.length === 0) {
      throw new BadRequestException('Request body must be a non-empty array of alerts');
    }
    // Collect all unique alertIds from the batch
    const uniqueAlertIds = [...new Set(alerts.map((dto) => dto.alertId))];

    // Check for duplicate alertIds in the batch
    if (uniqueAlertIds.length !== alerts.length) {
      throw new BadRequestException('Duplicate alertIds found in the batch');
    }

    // Check if any alertIds already exist in the database
    await this.validateAlertIds(uniqueAlertIds, userSiteId);

    const resolvedSites = await this.sitesService.batchResolveSiteIds(
      alerts.map((dto) => ({ siteId: dto.siteId, cicSiteId: dto.cicSiteId })),
    );

    const resolvedAlerts = alerts.map((dto, index) => {
      return {
        ...dto,
        siteId: resolvedSites[index].siteId,
        cicSiteId: resolvedSites[index].cicSiteId,
        pushTime: new Date(dto.pushTime),
      };
    });
    return this.alertModel.bulkCreate(resolvedAlerts);
  }

  /**
   * Validate that all alertIds don't already exist in the database
   */
  private async validateAlertIds(alertIds: string[], siteId: string): Promise<void> {
    const existingAlerts = await this.alertModel.findAll({
      where: { alertId: { [Op.in]: alertIds }, siteId: siteId },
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
   * Batch update alerts with video URLs
   * API 17.4HW-AC-004 Push alert video data
   */
  async updateAlertsVideo(videoDtos: PushAlertVideoDto[], userSiteId: string): Promise<void> {
    if (!Array.isArray(videoDtos) || videoDtos.length === 0) {
      throw new BadRequestException('Request body must be a non-empty array of video data');
    }

    // Collect all unique alertIds from the batch
    const alertIds = videoDtos.map((dto) => dto.alertId);

    // Check for duplicate alertIds in the batch
    const uniqueAlertIds = [...new Set(alertIds)];
    if (uniqueAlertIds.length !== alertIds.length) {
      throw new BadRequestException('Duplicate alertIds found in the batch');
    }

    // Validate all alerts exist in the database
    const existingAlerts = await this.alertModel.findAll({
      where: { alertId: alertIds, siteId: userSiteId },
    });

    // Process each video DTO in the batch
    for (const videoDto of videoDtos) {
      try {
        const alert = existingAlerts.find((a) => a.alertId === videoDto.alertId);
        if (!alert) {
          throw new NotFoundException(
            `Alert with alertId ${videoDto.alertId} not found in site id ${userSiteId}`,
          );
        }

        alert.videoUrl = videoDto.videoUrl;
        alert.videoUploadedAt = new Date(videoDto.pushTime);
        await alert.save();
      } catch (error) {
        this.logger.error(`Error updating alert video: ${error.message}`);
      }
    }
  }

  /**
   * Update handling status for multiple alerts in batch
   * API 17.6HW-AC-006 Push alert handling status
   */
  async updateHandlingStatus(
    alerts: UpdateAiAlertHandlingStatusDto[],
    userSiteId: string,
  ): Promise<void> {
    if (!Array.isArray(alerts) || alerts.length === 0) {
      throw new BadRequestException(
        'Request body must be a non-empty array of alert status updates',
      );
    }

    // Collect all unique alertIds from the batch
    const alertIds = alerts.map((a) => a.alertId);

    // check duplicatio alertId
    const uniqueAlertIds = [...new Set(alertIds)];
    if (uniqueAlertIds.length !== alertIds.length) {
      throw new BadRequestException('Duplicate alertIds found in the batch');
    }

    // Validate that all alertIds exist in the database
    const existingAlerts = await this.alertModel.findAll({
      where: { alertId: alertIds, siteId: userSiteId },
    });

    // Process each alert update
    for (const updateDto of alerts) {
      try {
        // Validate handleTime is provided when status is 2 (Processed)
        if (updateDto.alertStatus === AlertStatus.PROCESSED && !updateDto.handleTime) {
          throw new BadRequestException(
            `handleTime is required when alertStatus is 2 (Processed) for alertId: ${updateDto.alertId}`,
          );
        }

        // Find the alert
        const alert = existingAlerts.find((a) => a.alertId === updateDto.alertId);
        if (!alert) {
          throw new NotFoundException(`Alert with alertId ${updateDto.alertId} not found`);
        }

        // Update the alert
        alert.alertStatus = updateDto.alertStatus;
        alert.handleTime = new Date(updateDto.handleTime);
        await alert.save();
      } catch (error) {
        this.logger.error(error);
      }
    }
  }

  /**
   * Handle pull AI Monitoring alerts from vendor API
   */
  async handlePullAlerts(siteId: string): Promise<void> {
    try {
      this.logger.log(`[SERVICE] Pulling AI Monitoring alerts for siteId: ${siteId}`);

      const siteVendorConfig = await this.sitesService.getVendorKeysBySite(siteId);
      if (!siteVendorConfig) {
        throw new InternalServerErrorException(`Site with siteId '${siteId}' not found`);
      }

      let startTime = new Date(
        siteVendorConfig.lastSyncedAt ||
        new Date(new Date().setMinutes(new Date().getMinutes() - 5)).toISOString(),
      ).toISOString();
      let endTime = new Date().toISOString();

      const spVendor = new SpVendorService({
        baseUrl: siteVendorConfig.baseUrl,
        oauth2Url: siteVendorConfig.oauth2Url,
        clientId: siteVendorConfig.clientId,
        clientSecret: siteVendorConfig.clientSecret,
        siteId: siteId,
      });

      const { data } = await spVendor.getAlerts({
        siteId: siteId,
        pageNum: 1,
        pageSize: this.pageSize,
        startTime,
        endTime,
      });
      this.publishAlerts(data.list, siteId);

      // Emit new job to pull next page if needed
      // Note: Vendor API may not return totalCount for alerts, so we check if list is empty
      let pageNum = 2;
      while (data.list.length === this.pageSize) {
        const { data: nextPageData } = await spVendor.getAlerts({
          siteId: siteId,
          pageNum: pageNum,
          pageSize: this.pageSize,
          startTime,
          endTime,
        });
        if (nextPageData.list.length === 0) {
          break;
        }
        this.publishAlerts(nextPageData.list, siteId);
        pageNum++;
      }

      this.logger.log(
        `[SERVICE] Synced ${pageNum - 1} pages of ai_monitoring alerts for siteId: ${siteId} from ${startTime} to ${endTime}`,
      );
    } catch (error) {
      this.logger.error(`Failed to pull ai_monitoring alerts: ${error.message}`);
    }
  }

  publishAlerts(alerts: SpVendorAlertDto[], siteId: string): void {
    const pushAlerts: PushAiAlertDto[] = alerts.filter((alert) => alert.category4S === 'ai-monitoring').map((alert) => alert.toCMPAlert());

    this.messageBroker.publish(QUEUE_MESSAGE_PATTERNS.AI_MONITORING_ALERT, {
      type: AI_MONITORING_MESSAGE_TYPES.ALERT,
      data: pushAlerts,
      siteId: siteId,
    });
  }

  /**
   * Query alerts with site-based filtering and pagination
   * Filters by user's siteId or cicSiteId
   */
  async findAll(
    query: QueryAiAlertDto,
    userSiteId?: string,
    userCicSiteId?: number,
  ): Promise<{
    data: AiMonitoringDeviceAlert[];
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
          model: AiMonitoringDevice,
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
  ): Promise<AiMonitoringDeviceAlert> {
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
}
