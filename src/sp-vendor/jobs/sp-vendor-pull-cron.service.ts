import { Injectable, Logger, Inject } from '@nestjs/common';
import { IMessageBroker } from '../../common/interfaces/message-broker.interface';
import { QUEUE_MESSAGE_PATTERNS } from '../../common/constants/message-patterns.constant';
import { SitesService } from '../../modules/sites/sites.service';
import { CronExpression } from '@nestjs/schedule';
import { CronIfEnabled } from 'src/common/decorators/cron-enabled.decorator';

/**
 * Service for scheduling periodic pull of data from SP Vendor API
 * Emits messages to RabbitMQ queue every 5 minutes for each site
 * Handles all IoT device categories (ai-monitoring, smart-monitoring, tower-crane, etc.)
 */
@Injectable()
export class SpVendorPullCronService {
  private readonly logger = new Logger(SpVendorPullCronService.name);

  constructor(
    private readonly sitesService: SitesService,
    @Inject('MESSAGE_BROKER')
    private readonly messageBroker: IMessageBroker,
  ) {}

  /**
   * Cron job to emit pull measurements message every 5 minutes
   * Measurements are grouped by category4S and routed to appropriate insert workers
   */
  @CronIfEnabled(CronExpression.EVERY_30_SECONDS)
  async handlePullMeasurementsCron(): Promise<void> {
    try {
      const siteIds = await this.sitesService.getAllSiteIds();

      for (const siteId of siteIds) {
        try {
          this.messageBroker.publish(QUEUE_MESSAGE_PATTERNS.SP_VENDOR_PULL_MEASUREMENT, {
            type: QUEUE_MESSAGE_PATTERNS.SP_VENDOR_PULL_MEASUREMENT,
            siteId: siteId,
          });
          this.logger.log(`[CRON] Emitted pull measurements message for siteId: ${siteId}`);
        } catch (error) {
          this.logger.error(
            `[CRON] Failed to emit pull measurements message for siteId ${siteId}: ${error.message}`,
            error.stack,
          );
        }
      }
    } catch (error) {
      this.logger.error(`[CRON] Failed to execute pull measurements cron job: ${error.message}`);
    }
  }

  /**
   * Cron job to emit pull alerts message every 5 minutes
   * Alerts are grouped by category4S and routed to appropriate insert workers
   */
  @CronIfEnabled(CronExpression.EVERY_30_SECONDS)
  async handlePullAlertsCron(): Promise<void> {
    try {
      const siteIds = await this.sitesService.getAllSiteIds();

      for (const siteId of siteIds) {
        try {
          this.messageBroker.publish(QUEUE_MESSAGE_PATTERNS.SP_VENDOR_PULL_ALERT, {
            type: QUEUE_MESSAGE_PATTERNS.SP_VENDOR_PULL_ALERT,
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
    } catch (error) {
      this.logger.error(`[CRON] Failed to execute pull alerts cron job: ${error.message}`);
    }
  }
}
