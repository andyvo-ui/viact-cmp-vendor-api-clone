import { Controller, InternalServerErrorException, Logger, OnModuleInit } from '@nestjs/common';
import { MessagePattern, Payload, Ctx, RmqContext } from '@nestjs/microservices';
import { MobilePlantMeasurementsService } from '../services/mobile-plant-measurements.service';
import { MobilePlantAlertsService } from '../services/mobile-plant-alerts.service';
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
 * Worker controller for processing Mobile Plant Operation data from RabbitMQ
 * Receives batch messages and processes them as bulk database operations
 */
@Controller()
export class MobilePlantInsertWorker implements OnModuleInit {
  private readonly logger = new Logger(MobilePlantInsertWorker.name);

  constructor(
    private readonly mobilePlantMeasurementsService: MobilePlantMeasurementsService,
    private readonly mobilePlantAlertsService: MobilePlantAlertsService,
  ) {}

  onModuleInit(): void {
    this.logger.log('Mobile Plant Insert Worker Controller initialized');
  }

  /**
   * Handle measurement messages as batch
   * Pattern: mobile_plant_operation.insert.measurement
   * Receives array of measurements and processes as bulk insert
   */
  @MessagePattern(QUEUE_MESSAGE_PATTERNS.MOBILE_PLANT_OPERATION_MEASUREMENT)
  async handleInsertMeasurements(
    @Payload() message: InsertMeasurementPayload,
    @Ctx() context: RmqContext,
  ): Promise<void> {
    this.logger.log(
      `[INSERT_WORKER] Received message on pattern: ${QUEUE_MESSAGE_PATTERNS.MOBILE_PLANT_OPERATION_MEASUREMENT}`,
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

      await this.mobilePlantMeasurementsService.createBatch(measurements);
      this.logger.log(`Bulk inserted ${measurements.length} measurements for site ${siteId}`);
      channel.ack(originalMsg);
    } catch (error) {
      this.logger.error(`Failed to bulk insert measurements for site ${siteId}: ${error.message}`);
      channel.nack(originalMsg, false, true);
    }
  }

  /**
   * Handle alert messages as batch
   * Pattern: mobile_plant_operation.insert.alert
   * Receives array of alerts and processes as bulk insert
   */
  @MessagePattern(QUEUE_MESSAGE_PATTERNS.MOBILE_PLANT_OPERATION_ALERT)
  async handleInsertAlerts(
    @Payload() message: InsertAlertPayload,
    @Ctx() context: RmqContext,
  ): Promise<void> {
    this.logger.log(
      `[INSERT_WORKER] Received message on pattern: ${QUEUE_MESSAGE_PATTERNS.MOBILE_PLANT_OPERATION_ALERT}`,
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

      await this.mobilePlantAlertsService.createBatch(alerts);
      this.logger.log(`Bulk inserted ${alerts.length} alerts for site ${siteId}`);
      channel.ack(originalMsg);
    } catch (error) {
      this.logger.error(`Failed to bulk insert alerts for site ${siteId}: ${error.message}`);
      channel.nack(originalMsg, false, true);
    }
  }

}
