import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { AiMonitoringDeviceAlert } from 'src/database/models/ai-monitoring-alert.model';
import { PushAiAlertDto } from '../dto/push.ai-alert.param.dto';
import { PushAlertVideoDto } from '../dto/push.alert-video.param.dto';
import { UpdateAiAlertHandlingStatusDto } from '../dto/update.ai-alert-handling-status.param.dto';
import { AlertStatus } from 'src/common/enums/alert-status.enum';
import { OrganizationsService } from '../../organizations/organizations.service';
import { AiMonitoringDevicesService } from './ai-monitoring-devices.service';
import { SitesService } from 'src/modules/sites/sites.service';
import { Op } from 'sequelize';

/**
 * Service for managing AI Monitoring Device Alert data
 * API 17.3HW-AC-003 Push alerts data
 */
@Injectable()
export class AiMonitoringAlertsService {
  private readonly logger = new Logger(AiMonitoringAlertsService.name);
  constructor(
    @InjectModel(AiMonitoringDeviceAlert)
    private alertModel: typeof AiMonitoringDeviceAlert,
    private sitesService: SitesService,
  ) {}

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
          throw new NotFoundException(`Alert with alertId ${videoDto.alertId} not found in site id ${userSiteId}`);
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
}
