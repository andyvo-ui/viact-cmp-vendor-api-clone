import { Injectable, BadRequestException, NotFoundException, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { DigitalTrackingAlert } from 'src/database/models/digital-tracking-alert.model';
import { PushDigitalTrackingAlertDto } from '../dto/push.digital-tracking-alert.dto';
import { UpdateAlertHandlingStatusDto } from 'src/common/dto/update.alert-handling-status.param.dto';
import { AlertStatus } from 'src/common/enums/alert-status.enum';
import { SitesService } from 'src/modules/sites/sites.service';
import { DigitalTrackingDevicesService } from './digital-tracking-devices.service';

/**
 * Service for managing Digital Tracking Alert data
 * API 21.3SW-DTS-003 Push alerts data
 * API 21.4SW-DTS-004 Push alert handling status
 */
@Injectable()
export class DigitalTrackingAlertsService {
  private readonly logger = new Logger(DigitalTrackingAlertsService.name);

  constructor(
    @InjectModel(DigitalTrackingAlert)
    private alertModel: typeof DigitalTrackingAlert,
    private sitesService: SitesService,
    private digitalTrackingDevicesService: DigitalTrackingDevicesService,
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
   * Batch create Digital Tracking alert records
   */
  async createBatch(alerts: PushDigitalTrackingAlertDto[]): Promise<DigitalTrackingAlert[]> {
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
      await this.digitalTrackingDevicesService.validateDeviceSns(uniqueDeviceSns);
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
        alertTime: new Date(dto.alertTime),
        alertType: dto.alertType,
        alertMessage: dto.alertMessage,
        metadata: dto.metadata || null,
      };
    });

    return this.alertModel.bulkCreate(resolvedAlerts);
  }

  /**
   * Update handling status for multiple Digital Tracking alerts in batch
   */
  async updateHandlingStatus(
    alerts: UpdateAlertHandlingStatusDto[],
  ): Promise<DigitalTrackingAlert[]> {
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

    const results: DigitalTrackingAlert[] = [];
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
