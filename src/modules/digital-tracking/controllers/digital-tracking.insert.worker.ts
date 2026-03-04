import { Controller, InternalServerErrorException, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Payload, Ctx, RmqContext } from '@nestjs/microservices';
import { DigitalTrackingAlertsService } from '../services/digital-tracking-alerts.service';
import { PushDigitalTrackingAlertDto } from '../dto/push.digital-tracking-alert.dto';
import { QUEUE_MESSAGE_PATTERNS } from 'src/common/constants/message-patterns.constant';
import { executeWithRetry } from 'src/common/messaging/rabbitmq-consumer-retry.handler';
import { MessagePatternIfEnabled } from 'src/common/decorators/message-pattern-enabled.decorator';

export interface InsertAlertPayload {
  type: string;
  data: PushDigitalTrackingAlertDto[];
  siteId: string;
}


/**
 * Worker controller for processing Digital Tracking alerts from RabbitMQ
 * Receives batch messages and processes them as bulk database operations
 */
@Controller()
export class DigitalTrackingInsertWorker implements OnModuleInit {
  private readonly logger = new Logger(DigitalTrackingInsertWorker.name);

  constructor(
    private readonly digitalTrackingAlertsService: DigitalTrackingAlertsService,
    private readonly configService: ConfigService,
  ) {}

  onModuleInit(): void {
    this.logger.log('Digital Tracking Insert Worker Controller initialized');
  }

  /**
   * Handle alert messages as batch
   * Pattern: digitalised_tracking_system.insert.alert
   * Receives array of alerts and processes as bulk insert
   */
  @MessagePatternIfEnabled(QUEUE_MESSAGE_PATTERNS.DIGITALISED_TRACKING_SYSTEM_ALERT)
  async handleInsertAlerts(
    @Payload() message: InsertAlertPayload,
    @Ctx() context: RmqContext,
  ): Promise<void> {
    this.logger.log(
      `[INSERT_WORKER] Received message on pattern: ${QUEUE_MESSAGE_PATTERNS.DIGITALISED_TRACKING_SYSTEM_ALERT}`,
    );
    const { siteId, data: alerts } = message;

    await executeWithRetry(context, this.configService, this.logger, async () => {
      if (!siteId) {
        throw new InternalServerErrorException('Missing siteId in alert message');
      }
      if (!Array.isArray(alerts) || alerts.length === 0) {
        throw new InternalServerErrorException(
          'Invalid or empty alerts array in alert message',
        );
      }

      await this.digitalTrackingAlertsService.createBatch(alerts);
      this.logger.log(`Bulk inserted ${alerts.length} alerts for site ${siteId}`);
    });
  }

}
