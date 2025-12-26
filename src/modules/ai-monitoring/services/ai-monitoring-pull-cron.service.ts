import { Injectable, Logger, Inject } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectModel } from '@nestjs/sequelize';
import { AiMonitoringDevice } from 'src/database/models/ai-monitoring-device.model';
import { IMessageBroker } from 'src/common/interfaces/message-broker.interface';
import { QUEUE_MESSAGE_PATTERNS } from 'src/common/constants/message-patterns.constant';
import { SitesService } from 'src/modules/sites/sites.service';

/**
 * Service for scheduling periodic pull of AI Monitoring devices from vendor API
 * Emits messages to RabbitMQ queue every 5 minutes for each site with AI monitoring devices
 */
@Injectable()
export class AiMonitoringPullCronService {
  private readonly logger = new Logger(AiMonitoringPullCronService.name);

  constructor(
    private readonly sitesService: SitesService,
    @Inject('MESSAGE_BROKER')
    private readonly messageBroker: IMessageBroker,
  ) {}

  /**
   * Cron job to emit pull devices message every 5 minutes
   * Runs at: 0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55 minutes of every hour
   */
  @Cron(CronExpression.EVERY_5_MINUTES)
  async handlePullAiMonitoringDevicesCron(): Promise<void> {
    this.logger.log('[CRON] Starting scheduled pull AI Monitoring devices job');

    try {
      const siteIds = await this.sitesService.getAllSiteIds();
      this.logger.log(`[CRON] Found ${siteIds.length} unique site(s) with AI monitoring devices`);

      if (siteIds.length === 0) {
        this.logger.warn('[CRON] No sites found with AI monitoring devices, skipping pull');
        return;
      }

      for (const siteId of siteIds) {
        try {
          this.messageBroker.publish(QUEUE_MESSAGE_PATTERNS.AI_MONITORING_PULL_DEVICE, {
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

  /**
   * Cron job to emit pull alerts message every 5 minutes
   * Runs at: 0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55 minutes of every hour
   */
  @Cron(CronExpression.EVERY_5_MINUTES)
  async handlePullAiMonitoringAlertsCron(): Promise<void> {
    this.logger.log('[CRON] Starting scheduled pull AI Monitoring alerts job');

    try {
      const siteIds = await this.sitesService.getAllSiteIds();
      this.logger.log(`[CRON] Found ${siteIds.length} unique site(s) with AI monitoring devices`);

      if (siteIds.length === 0) {
        this.logger.warn('[CRON] No sites found with AI monitoring devices, skipping pull');
        return;
      }

      for (const siteId of siteIds) {
        try {
          this.messageBroker.publish(QUEUE_MESSAGE_PATTERNS.AI_MONITORING_PULL_ALERT, {
            siteId: siteId,
          });
          this.logger.log(`[CRON] Emitted pull alerts message for siteId: ${siteId}`);
        } catch (error) {
          this.logger.error(
            `[CRON] Failed to emit pull alerts message for siteId ${siteId}: ${error.message}`,
            error.stack,
          );
        }
      }

      this.logger.log(`[CRON] Completed scheduled pull alerts job for ${siteIds.length} site(s)`);
    } catch (error) {
      this.logger.error(`[CRON] Failed to execute pull alerts cron job: ${error.message}`);
    }
  }
}
