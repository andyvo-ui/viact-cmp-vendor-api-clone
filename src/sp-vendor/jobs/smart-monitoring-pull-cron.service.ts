import { Injectable, Logger, Inject } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectModel } from '@nestjs/sequelize';
import { SmartMonitoringDevice } from 'src/database/models/smart-monitoring-device.model';
import { IMessageBroker } from 'src/common/interfaces/message-broker.interface';
import { QUEUE_MESSAGE_PATTERNS } from 'src/common/constants/message-patterns.constant';
import { SitesService } from 'src/modules/sites/sites.service';

/**
 * Service for scheduling periodic pull of Smart Monitoring devices from vendor API
 * Emits messages to RabbitMQ queue every 5 minutes for each site with Smart Monitoring devices
 */
@Injectable()
export class SmartMonitoringPullCronService {
  private readonly logger = new Logger(SmartMonitoringPullCronService.name);

  constructor(
    private readonly sitesService: SitesService,
    @Inject('MESSAGE_BROKER')
    private readonly messageBroker: IMessageBroker,
  ) {}

  /**
   * Cron job to emit pull devices message every 5 minutes
   */
  @Cron(CronExpression.EVERY_30_SECONDS)
  async handlePullSmartMonitoringDevicesCron(): Promise<void> {
    this.logger.log('[CRON] Starting scheduled pull Smart Monitoring devices job');

    try {
      const siteIds = await this.sitesService.getAllSiteIds();
      this.logger.log(`[CRON] Found ${siteIds.length} unique site(s) with Smart Monitoring devices`);

      if (siteIds.length === 0) {
        this.logger.warn('[CRON] No sites found with Smart Monitoring devices, skipping pull');
        return;
      }

      for (const siteId of siteIds) {
        try {
          this.messageBroker.publish(QUEUE_MESSAGE_PATTERNS.SMART_MONITORING_DEVICE_PULL_DEVICE, {
            siteId: siteId,
          });
          this.logger.log(`[CRON] Emitted pull devices message for siteId: ${siteId}`);
        } catch (error) {
          this.logger.error(
            `[CRON] Failed to emit pull devices message for siteId ${siteId}: ${error.message}`,
            error.stack,
          );
        }
      }

      this.logger.log(`[CRON] Completed scheduled pull devices job for ${siteIds.length} site(s)`);
    } catch (error) {
      this.logger.error(`[CRON] Failed to execute pull devices cron job: ${error.message}`);
    }
  }
}
