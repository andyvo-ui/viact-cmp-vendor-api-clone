import { Controller, InternalServerErrorException, Logger, OnModuleInit } from '@nestjs/common';
import { MessagePattern, Payload, Ctx, RmqContext } from '@nestjs/microservices';
import { LockKeyMeasurementsService } from '../services/lock-key-measurements.service';
import { LockKeyAlertsService } from '../services/lock-key-alerts.service';
import { QUEUE_MESSAGE_PATTERNS } from 'src/common/constants/message-patterns.constant';

export interface InsertMeasurementPayload {
  type: string;
  data: any[];
  siteId: string;
}

export interface InsertAlertPayload {
  type: string;
  data: any[];
  siteId: string;
}


/**
 * Worker controller for processing Lock Key data from RabbitMQ
 * Receives batch messages and processes them as bulk database operations
 */
@Controller()
export class LockKeyInsertWorker implements OnModuleInit {
  private readonly logger = new Logger(LockKeyInsertWorker.name);

  constructor(
    private readonly lockKeyMeasurementsService: LockKeyMeasurementsService,
    private readonly lockKeyAlertsService: LockKeyAlertsService,
  ) {}

  onModuleInit(): void {
    this.logger.log('Lock Key Insert Worker Controller initialized');
  }

  /**
   * Handle measurement messages as batch
   * Pattern: lock_key.insert.measurement
   * Receives array of measurements and processes as bulk insert
   */
  @MessagePattern(QUEUE_MESSAGE_PATTERNS.LOCK_KEY_MEASUREMENT)
  async handleInsertMeasurements(
    @Payload() message: InsertMeasurementPayload,
    @Ctx() context: RmqContext,
  ): Promise<void> {
    this.logger.log(
      `[INSERT_WORKER] Received message on pattern: ${QUEUE_MESSAGE_PATTERNS.LOCK_KEY_MEASUREMENT}`,
    );
    const { siteId, data: measurements } = message;
    const channel = context.getChannelRef();
    const originalMsg = context.getMessage();

    try {
      if (!siteId) {
        throw new InternalServerErrorException('Missing siteId in measurement message');
      }
      if (!Array.isArray(measurements) || measurements.length === 0) {
        throw new InternalServerErrorException(
          'Invalid or empty measurements array in measurement message',
        );
      }

      await this.lockKeyMeasurementsService.createBatch(measurements);
      this.logger.log(`Bulk inserted ${measurements.length} measurements for site ${siteId}`);
      channel.ack(originalMsg);
    } catch (error) {
      this.logger.error(`Failed to bulk insert measurements for site ${siteId}: ${error.message}`);
      channel.nack(originalMsg, false, true);
    }
  }

  /**
   * Handle alert messages as batch
   * Pattern: lock_key.insert.alert
   * Receives array of alerts and processes as bulk insert
   */
  @MessagePattern(QUEUE_MESSAGE_PATTERNS.LOCK_KEY_ALERT)
  async handleInsertAlerts(
    @Payload() message: InsertAlertPayload,
    @Ctx() context: RmqContext,
  ): Promise<void> {
    this.logger.log(
      `[INSERT_WORKER] Received message on pattern: ${QUEUE_MESSAGE_PATTERNS.LOCK_KEY_ALERT}`,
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

      await this.lockKeyAlertsService.createBatch(alerts);
      this.logger.log(`Bulk inserted ${alerts.length} alerts for site ${siteId}`);
      channel.ack(originalMsg);
    } catch (error) {
      this.logger.error(`Failed to bulk insert alerts for site ${siteId}: ${error.message}`);
      channel.nack(originalMsg, false, true);
    }
  }

}
