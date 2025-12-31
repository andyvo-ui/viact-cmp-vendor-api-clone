import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { SmartMonitoringDeviceAlert } from 'src/database/models/smart-monitoring-device-alert.model';
import { PushAlertDto } from '../dto/push.alert.param.dto';
import { OrganizationsService } from 'src/modules/organizations/organizations.service';
import { SmartMonitoringDevicesService } from './smart-monitoring-devices.service';
import { SitesService } from 'src/modules/sites/sites.service';
import { UpdateAlertHandlingStatusDto } from 'src/common/dto/update.alert-handling-status.param.dto';
import { AlertTypeLabels, AlertTypesRequiringNum } from '../enums/alert-type.enum';
import { AlertStatus } from 'src/common/enums/alert-status.enum';

/**
 * Service for managing Smart Monitoring Device Alert data
 */
@Injectable()
export class SmartMonitoringAlertsService {
  constructor(
    @InjectModel(SmartMonitoringDeviceAlert)
    private alertModel: typeof SmartMonitoringDeviceAlert,
    private organizationsService: OrganizationsService,
    private smartMonitoringDevicesService: SmartMonitoringDevicesService,
    private sitesService: SitesService,
  ) {}

  /**
   * Batch create alert records using bulkInsert for better performance
   * Validates all siteIds, cicSiteIds, and deviceSns exist before processing
   * Uses batch resolveSiteIds to minimize database queries
   */
  async createBatch(alerts: PushAlertDto[]): Promise<SmartMonitoringDeviceAlert[]> {
    if (!Array.isArray(alerts) || alerts.length === 0) {
      throw new BadRequestException('Request body must be a non-empty array of alerts');
    }

    const uniqueDeviceSns = [...new Set(alerts.map((dto) => dto.deviceSn))];
    const uniqueAlertIds = [...new Set(alerts.map((dto) => dto.alertId))];

    // Validate all deviceSns exist in the database
    if (uniqueDeviceSns.length > 0) {
      await this.validateDeviceSns(uniqueDeviceSns);
    }
    // Check for duplicate alertIds in the batch
    if (uniqueAlertIds.length !== alerts.length) {
      throw new BadRequestException('Duplicate alertIds found in the batch');
    }

    // Check if any alertIds already exist in the database
    await this.validateAlertIds(uniqueAlertIds);

    // Resolve all siteIds and cicSiteIds in batch
    const resolvedSites = await this.sitesService.batchResolveSiteIds(
      alerts.map((dto) => ({ siteId: dto.siteId, cicSiteId: dto.cicSiteId })),
    );

    // Prepare all alerts for bulk insert
    const resolvedAlerts = alerts.map((dto, index) => {
      // Parse pushTime to Date
      return {
        siteId: resolvedSites[index].siteId,
        cicSiteId: resolvedSites[index].cicSiteId,
        deviceSn: dto.deviceSn,
        pushTime: new Date(dto.pushTime),
        alertId: dto.alertId,
        alertType: dto.alertType,
        alertLevel: dto.alertLevel,
        alertMessage: dto.alertMessage,
        alertTime: new Date(dto.alertTime),
        alertNum: dto.alertNum || null,
        metadata: dto.metadata || null,
      };
    });

    // Bulk insert all alerts
    return this.alertModel.bulkCreate(resolvedAlerts);
  }

  /**
   * Validate that all deviceSns exist in the smart_monitoring_devices table
   */
  private async validateDeviceSns(deviceSns: string[]): Promise<void> {
    const invalidDeviceSns: string[] = [];

    // Check each deviceSn
    for (const deviceSn of deviceSns) {
      try {
        await this.smartMonitoringDevicesService.findByDeviceSn(deviceSn);
      } catch (error) {
        if (error instanceof NotFoundException) {
          invalidDeviceSns.push(deviceSn);
        } else {
          // Re-throw if it's not a NotFoundException
          throw error;
        }
      }
    }

    // If any deviceSns are invalid, throw a BadRequestException with all invalid IDs
    if (invalidDeviceSns.length > 0) {
      throw new BadRequestException(
        `Invalid deviceSn(s): ${invalidDeviceSns.join(', ')}. Please ensure all deviceSns exist in the smart_monitoring_devices table.`,
      );
    }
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
   * Update handling status for multiple alerts in batch
   * CIC 14.4HW-SW-004 Push alert handling status
   */
  async updateHandlingStatus(
    alerts: UpdateAlertHandlingStatusDto[],
  ): Promise<SmartMonitoringDeviceAlert[]> {
    // Collect all unique alertIds from the batch
    const alertIds = alerts.map((a) => a.alertId);

    // Validate that all alertIds exist in the database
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

    // Process each alert update
    const results: SmartMonitoringDeviceAlert[] = [];
    for (const updateDto of alerts) {
      // Validate handleTime is provided when status is 2 (Processed)
      if (updateDto.alertStatus === AlertStatus.PROCESSED && !updateDto.handleTime) {
        throw new BadRequestException(
          `handleTime is required when alertStatus is 2 (Processed) for alertId: ${updateDto.alertId}`,
        );
      }

      // Parse pushTime to Date
      const pushTime = new Date(updateDto.pushTime);
      if (isNaN(pushTime.getTime())) {
        throw new BadRequestException(
          `Invalid pushTime format for alertId ${updateDto.alertId}. Must be ISO 8601 format`,
        );
      }

      // Parse handleTime to Date if provided
      let handleTime: Date | null = null;
      if (updateDto.handleTime) {
        handleTime = new Date(updateDto.handleTime);
        if (isNaN(handleTime.getTime())) {
          throw new BadRequestException(
            `Invalid handleTime format for alertId ${updateDto.alertId}. Must be ISO 8601 format`,
          );
        }
      }

      // Find the alert
      const alert = existingAlerts.find((a) => a.alertId === updateDto.alertId);
      if (!alert) {
        throw new NotFoundException(`Alert with alertId ${updateDto.alertId} not found`);
      }

      // Update the alert
      alert.alertStatus = updateDto.alertStatus;
      alert.pushTime = pushTime;
      alert.handleTime = handleTime;
      await alert.save();

      results.push(alert);
    }

    return results;
  }
}
