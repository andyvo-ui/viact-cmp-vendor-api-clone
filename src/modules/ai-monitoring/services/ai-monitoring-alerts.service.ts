import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { AiMonitoringDeviceAlert } from 'src/database/models/ai-monitoring-alert.model';
import { PushAiAlertDto } from '../dto/push.ai-alert.param.dto';
import { PushAlertVideoDto } from '../dto/push.alert-video.param.dto';
import { UpdateAiAlertHandlingStatusDto } from '../dto/update.ai-alert-handling-status.param.dto';
import { AlertStatus } from 'src/common/enums/alert-status.enum';
import { OrganizationsService } from '../../organizations/organizations.service';
import { AiMonitoringDevicesService } from './ai-monitoring-devices.service';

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
    private organizationsService: OrganizationsService,
    private aiMonitoringDevicesService: AiMonitoringDevicesService,
  ) {}

  /**
   * Create a single alert record
   * Validates siteId or cicSiteId exists before creating
   */
  private async createSingleAlert(
    siteId: string | undefined,
    cicSiteId: number | undefined,
    deviceSn: string,
    pushTime: Date,
    alertId: string,
    alertType: number,
    alertLevel: number,
    alertMessage: any,
    alertTime: Date,
    metadata: any,
  ): Promise<AiMonitoringDeviceAlert> {
    // Create alert record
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

  /**
   * Create alert record from a DTO
   * Validates siteId or cicSiteId exists before creating
   */
  async create(alertDto: PushAiAlertDto): Promise<AiMonitoringDeviceAlert> {
    // Validate that at least one of siteId or cicSiteId is provided
    if (!alertDto.siteId && !alertDto.cicSiteId) {
      throw new BadRequestException('Either siteId or cicSiteId is required');
    }

    let finalSiteId: string | undefined = alertDto.siteId;
    let finalCicSiteId: number | undefined = alertDto.cicSiteId;

    // Validate siteId exists if provided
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

    // Validate cicSiteId exists if provided, and look up siteId if only cicSiteId is provided
    if (alertDto.cicSiteId) {
      try {
        const organization = await this.organizationsService.findByCicSiteId(alertDto.cicSiteId);
        // If siteId was not provided, use the siteId from the organization
        if (!finalSiteId) {
          finalSiteId = organization.siteId;
        }
      } catch (error) {
        if (error instanceof NotFoundException) {
          throw new BadRequestException(
            `Invalid cicSiteId: ${alertDto.cicSiteId}. Please ensure the cicSiteId exists in the organizations table.`,
          );
        }
        throw error;
      }
    }

    // Note: We're not validating deviceSn exists in ai_monitoring_devices table
    // as per the requirement to simply index by deviceSn, siteId, cicSiteId
    // The device might not be registered yet when an alert is pushed

    // Parse pushTime to Date
    const pushTime = new Date(alertDto.pushTime);
    if (isNaN(pushTime.getTime())) {
      throw new BadRequestException('Invalid pushTime format. Must be ISO 8601 format');
    }

    // Parse alertTime to Date
    const alertTime = new Date(alertDto.alertTime);
    if (isNaN(alertTime.getTime())) {
      throw new BadRequestException('Invalid alertTime format. Must be ISO 8601 format');
    }

    // Check if alertId already exists
    const existingAlert = await this.alertModel.findOne({
      where: { alertId: alertDto.alertId },
    });
    if (existingAlert) {
      throw new BadRequestException(`Alert with alertId ${alertDto.alertId} already exists`);
    }

    // Create alert record
    const alert = await this.createSingleAlert(
      finalSiteId,
      finalCicSiteId,
      alertDto.deviceSn,
      pushTime,
      alertDto.alertId,
      alertDto.alertType,
      alertDto.alertLevel,
      alertDto.alertMessage,
      alertTime,
      alertDto.metadata,
    );

    return alert;
  }

  /**
   * Batch create alert records
   * Validates all siteIds and cicSiteIds exist before processing
   * Processes multiple alerts sequentially
   */
  async createBatch(alerts: PushAiAlertDto[]): Promise<AiMonitoringDeviceAlert[]> {
    if (!Array.isArray(alerts) || alerts.length === 0) {
      throw new BadRequestException('Request body must be a non-empty array of alerts');
    }

    // Collect all unique siteIds from the batch
    const uniqueSiteIds = [
      ...new Set(alerts.map((dto) => dto.siteId).filter((id): id is string => id !== undefined)),
    ];

    // Collect all unique cicSiteIds from the batch (filter out undefined/null)
    const uniqueCicSiteIds = [
      ...new Set(
        alerts
          .map((dto) => dto.cicSiteId)
          .filter((id): id is number => id !== undefined && id !== null),
      ),
    ];

    // Collect all unique alertIds from the batch
    const uniqueAlertIds = [...new Set(alerts.map((dto) => dto.alertId))];

    // Validate all siteIds exist in the database
    if (uniqueSiteIds.length > 0) {
      await this.organizationsService.validateSiteIds(uniqueSiteIds);
    }

    // Validate all cicSiteIds exist in the database if provided
    if (uniqueCicSiteIds.length > 0) {
      await this.organizationsService.validateCicSiteIds(uniqueCicSiteIds);
    }

    // Check for duplicate alertIds in the batch
    if (uniqueAlertIds.length !== alerts.length) {
      throw new BadRequestException('Duplicate alertIds found in the batch');
    }

    // Check if any alertIds already exist in the database
    await this.validateAlertIds(uniqueAlertIds);

    // Process each alert DTO in the batch
    const results: AiMonitoringDeviceAlert[] = [];
    for (const dto of alerts) {
      // Validate that at least one of siteId or cicSiteId is provided
      if (!dto.siteId && !dto.cicSiteId) {
        throw new BadRequestException('Either siteId or cicSiteId is required for each alert');
      }

      // Create alert
      const alert = await this.create(dto);
      results.push(alert);
    }

    return results;
  }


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
   * Update alert with video URL
   * API 17.4HW-AC-004 Push alert video data
   */
  async updateAlertVideo(videoDto: PushAlertVideoDto): Promise<AiMonitoringDeviceAlert> {
    // Find the alert by alertId
    const alert = await this.alertModel.findOne({
      where: { alertId: videoDto.alertId },
    });

    if (!alert) {
      throw new NotFoundException(`Alert with alertId ${videoDto.alertId} not found`);
    }

    // Update alert with video URL and upload time
    // New video will replace existing one if it exists
    alert.videoUrl = videoDto.videoUrl;
    alert.videoUploadedAt = new Date(videoDto.pushTime);
    await alert.save();

    return alert;
  }

  /**
   * Batch update alerts with video URLs
   * API 17.4HW-AC-004 Push alert video data
   */
  async updateAlertsVideo(videoDtos: PushAlertVideoDto[]): Promise<AiMonitoringDeviceAlert[]> {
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
      where: { alertId: alertIds },
    });

    const existingAlertIds = new Set(existingAlerts.map((a) => a.alertId));
    const missingAlertIds = alertIds.filter((id) => !existingAlertIds.has(id));

    if (missingAlertIds.length > 0) {
      throw new BadRequestException(
        `Alert(s) with alertId(s) ${missingAlertIds.join(', ')} not found`,
      );
    }

    // Process each video DTO in the batch
    const results: AiMonitoringDeviceAlert[] = [];
    for (const videoDto of videoDtos) {
      const alert = await this.updateAlertVideo(videoDto);
      results.push(alert);
    }

    return results;
  }

  /**
   * Update handling status for multiple alerts in batch
   * API 17.6HW-AC-006 Push alert handling status
   */
  async updateHandlingStatus(
    alerts: UpdateAiAlertHandlingStatusDto[],
  ): Promise<AiMonitoringDeviceAlert[]> {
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
      where: { alertId: alertIds },
    });

    if (existingAlerts.length !== alertIds.length) {
      throw new BadRequestException('Alert(s) with alertId(s) not found');
    }

    // Process each alert update
    const results: AiMonitoringDeviceAlert[] = [];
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

        results.push(alert);
      } catch (error) {
        this.logger.error(error);
      }
    }

    return results;
  }
}
