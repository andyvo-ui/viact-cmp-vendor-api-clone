import { Controller, InternalServerErrorException, Logger, OnModuleInit } from '@nestjs/common';
import { MessagePattern, Payload, Ctx, RmqContext } from '@nestjs/microservices';
import { MewpAlertsService } from '../services/mewp-alerts.service';
import { PushMewpAlertDto } from '../dto/push.mewp-alert.dto';
import { QUEUE_MESSAGE_PATTERNS } from 'src/common/constants/message-patterns.constant';

export interface InsertAlertPayload {
  type: string;
  data: PushMewpAlertDto[];
  siteId: string;
}

/**
 * Worker controller for processing MEWP alerts from RabbitMQ
 * Receives batch messages and processes them as bulk database operations
 */
@Controller()
export class MewpInsertWorker implements OnModuleInit {
  private readonly logger = new Logger(MewpInsertWorker.name);

  constructor(
    private readonly mewpAlertsService: MewpAlertsService,
  ) {}

  onModuleInit(): void {
    this.logger.log('MEWP Insert Worker Controller initialized');
  }

  /**
   * Handle alert messages as batch
   * Pattern: mewp.insert.alert
   * Receives array of alerts and processes as bulk insert
   */
  @MessagePattern(QUEUE_MESSAGE_PATTERNS.MEWP_ALERT)
  async handleInsertAlerts(
    @Payload() message: InsertAlertPayload,
    @Ctx() context: RmqContext,
  ): Promise<void> {
    this.logger.log(
      `[INSERT_WORKER] Received message on pattern: ${QUEUE_MESSAGE_PATTERNS.MEWP_ALERT}`,
    );
    const { siteId, data: alerts } = message;
    const channel = context.getChannelRef();
    const originalMsg = context.getMessage();

    try {
      if (!siteId) {
        throw new InternalServerErrorException('Missing siteId in alert message');
      }
      if (!Array.isArray(alerts) || alerts.length === 0) {
        throw new InternalServerErrorException(
          'Invalid or empty alerts array in alert message',
        );
      }

      await this.mewpAlertsService.createBatch(alerts);
      this.logger.log(`Bulk inserted ${alerts.length} alerts for site ${siteId}`);
      channel.ack(originalMsg);
    } catch (error) {
      this.logger.error(`Failed to bulk insert alerts for site ${siteId}: ${error.message}`);
      channel.nack(originalMsg, false, true);
    }
  }
}
