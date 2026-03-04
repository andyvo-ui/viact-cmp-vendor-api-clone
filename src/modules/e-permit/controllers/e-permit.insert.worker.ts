import { Controller, InternalServerErrorException, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Payload, Ctx, RmqContext } from '@nestjs/microservices';
import { EPermitAlertsService } from '../services/e-permit-alerts.service';
import { PushEPermitAlertDto } from '../dto/push-alert.dto';
import { QUEUE_MESSAGE_PATTERNS } from 'src/common/constants/message-patterns.constant';
import { executeWithRetry } from 'src/common/messaging/rabbitmq-consumer-retry.handler';
import { MessagePatternIfEnabled } from 'src/common/decorators/message-pattern-enabled.decorator';

export interface InsertAlertPayload {
  type: string;
  data: PushEPermitAlertDto[];
  siteId: string;
}

/**
 * Worker controller for processing E-Permit alerts from RabbitMQ
 * Receives batch messages and processes them as bulk database operations
 */
@Controller()
export class EPermitInsertWorker implements OnModuleInit {
  private readonly logger = new Logger(EPermitInsertWorker.name);

  constructor(
    private readonly ePermitAlertsService: EPermitAlertsService,
    private readonly configService: ConfigService,
  ) {}

  onModuleInit(): void {
    this.logger.log('E-Permit Insert Worker Controller initialized');
  }

  /**
   * Handle alert messages as batch
   * Pattern: e_permit.insert.alert
   * Receives array of alerts and processes as bulk insert
   */
  @MessagePatternIfEnabled(QUEUE_MESSAGE_PATTERNS.E_PERMIT_ALERT)
  async handleInsertAlerts(
    @Payload() message: InsertAlertPayload,
    @Ctx() context: RmqContext,
  ): Promise<void> {
    this.logger.log(
      `[INSERT_WORKER] Received message on pattern: ${QUEUE_MESSAGE_PATTERNS.E_PERMIT_ALERT}`,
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

      await this.ePermitAlertsService.createBatch(alerts);
      this.logger.log(`Bulk inserted ${alerts.length} alerts for site ${siteId}`);
    });
  }
}
