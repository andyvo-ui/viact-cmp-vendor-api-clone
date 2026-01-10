import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { ConfinedSpaceAlert } from 'src/database/models/confined-space-alert.model';
import { PushAlertDto } from '../dto/push.alert.param.dto';
import { PushAlertVideoDto } from '../dto/push.alert-video.param.dto';
import { UpdateAlertHandlingStatusDto } from 'src/common/dto/update.alert-handling-status.param.dto';
import { AlertStatus } from 'src/common/enums/alert-status.enum';
import { SitesService } from '../../sites/sites.service';
import { ConfinedSpaceDevicesService } from './confined-space-devices.service';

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
}
