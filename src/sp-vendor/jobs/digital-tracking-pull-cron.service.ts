import { Injectable, Logger, Inject } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { IMessageBroker } from 'src/common/interfaces/message-broker.interface';
import { QUEUE_MESSAGE_PATTERNS } from 'src/common/constants/message-patterns.constant';
import { SitesService } from 'src/modules/sites/sites.service';

/**
 * Service for scheduling periodic pull of Digital Tracking devices from vendor API
 * Emits messages to RabbitMQ queue every 5 minutes for each site with Digital Tracking devices
 */
@Injectable()
export class DigitalTrackingPullCronService {
  private readonly logger = new Logger(DigitalTrackingPullCronService.name);

  constructor(
    private readonly sitesService: SitesService,
    @Inject('MESSAGE_BROKER')
    private readonly messageBroker: IMessageBroker,
  ) {}

  /**
   * Cron job to emit pull software data message every 5 minutes
   */
  @Cron(CronExpression.EVERY_30_SECONDS)
  async handlePullDigitalTrackingDataCron(): Promise<void> {
    this.logger.log('[CRON] Starting scheduled pull Digital Tracking software data job');

    try {
      const siteIds = await this.sitesService.getAllSiteIds();
      this.logger.log(`[CRON] Found ${siteIds.length} unique site(s) with Digital Tracking software data`);

      if (siteIds.length === 0) {
        this.logger.warn('[CRON] No sites found with Digital Tracking software data, skipping pull');
        return;
      }

      for (const siteId of siteIds) {
        try {
          this.messageBroker.publish(QUEUE_MESSAGE_PATTERNS.DIGITALISED_TRACKING_SYSTEM_PULL_DATA, {
            siteId: siteId,
          });
          this.logger.log(`[CRON] Emitted pull software data message for siteId: ${siteId}`);
        } catch (error) {
          this.logger.error(
            `[CRON] Failed to emit pull software data message for siteId ${siteId}: ${error.message}`,
            error.stack,
          );
        }
      }

      this.logger.log(`[CRON] Completed scheduled pull software data job for ${siteIds.length} site(s)`);
    } catch (error) {
      this.logger.error(`[CRON] Failed to execute pull software data cron job: ${error.message}`);
    }
  }
}
