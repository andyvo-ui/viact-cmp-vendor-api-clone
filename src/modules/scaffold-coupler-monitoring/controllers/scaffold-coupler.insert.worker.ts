import { Controller, InternalServerErrorException, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Payload, Ctx, RmqContext } from '@nestjs/microservices';
import { ScaffoldCouplerMeasurementsService } from '../services/scaffold-coupler-measurements.service';
import { ScaffoldCouplerAlertsService } from '../services/scaffold-coupler-alerts.service';
import { QUEUE_MESSAGE_PATTERNS } from 'src/common/constants/message-patterns.constant';
import { executeWithRetry } from 'src/common/messaging/rabbitmq-consumer-retry.handler';
import { MessagePatternIfEnabled } from 'src/common/decorators/message-pattern-enabled.decorator';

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
 * Worker controller for processing Scaffold Coupler data from RabbitMQ
 * Receives batch messages and processes them as bulk database operations
 */
@Controller()
export class ScaffoldCouplerInsertWorker implements OnModuleInit {
  private readonly logger = new Logger(ScaffoldCouplerInsertWorker.name);

  constructor(
    private readonly scaffoldCouplerMeasurementsService: ScaffoldCouplerMeasurementsService,
    private readonly scaffoldCouplerAlertsService: ScaffoldCouplerAlertsService,
    private readonly configService: ConfigService,
  ) {}

  onModuleInit(): void {
    this.logger.log('Scaffold Coupler Insert Worker Controller initialized');
  }

  /**
   * Handle measurement messages as batch
   * Pattern: scaffold_coupler.insert.measurement
   * Receives array of measurements and processes as bulk insert
   */
  @MessagePatternIfEnabled(QUEUE_MESSAGE_PATTERNS.SCAFFOLD_COUPLER_MEASUREMENT)
  async handleInsertMeasurements(
    @Payload() message: InsertMeasurementPayload,
    @Ctx() context: RmqContext,
  ): Promise<void> {
    this.logger.log(
      `[INSERT_WORKER] Received message on pattern: ${QUEUE_MESSAGE_PATTERNS.SCAFFOLD_COUPLER_MEASUREMENT}`,
    );
    const { siteId, data: measurements } = message;

    await executeWithRetry(context, this.configService, this.logger, async () => {
      if (!siteId) {
        throw new InternalServerErrorException('Missing siteId in measurement message');
      }
      if (!Array.isArray(measurements) || measurements.length === 0) {
        throw new InternalServerErrorException(
          'Invalid or empty measurements array in measurement message',
        );
      }

      await this.scaffoldCouplerMeasurementsService.createBatch(measurements);
      this.logger.log(`Bulk inserted ${measurements.length} measurements for site ${siteId}`);
    });
  }

  /**
   * Handle alert messages as batch
   * Pattern: scaffold_coupler.insert.alert
   * Receives array of alerts and processes as bulk insert
   */
  @MessagePatternIfEnabled(QUEUE_MESSAGE_PATTERNS.SCAFFOLD_COUPLER_ALERT)
  async handleInsertAlerts(
    @Payload() message: InsertAlertPayload,
    @Ctx() context: RmqContext,
  ): Promise<void> {
    this.logger.log(
      `[INSERT_WORKER] Received message on pattern: ${QUEUE_MESSAGE_PATTERNS.SCAFFOLD_COUPLER_ALERT}`,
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

      await this.scaffoldCouplerAlertsService.createBatch(alerts);
      this.logger.log(`Bulk inserted ${alerts.length} alerts for site ${siteId}`);
    });
  }

}
