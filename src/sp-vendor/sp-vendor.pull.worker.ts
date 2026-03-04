import {
  Controller,
  Inject,
  InternalServerErrorException,
  Logger,
  OnModuleInit,
} from '@nestjs/common';
import { Payload, Ctx, RmqContext } from '@nestjs/microservices';
import { QUEUE_MESSAGE_PATTERNS } from 'src/common/constants/message-patterns.constant';
import { MessagePatternIfEnabled } from 'src/common/decorators/message-pattern-enabled.decorator';
import { SpVendorPullService } from './sp-vendor-pull.service';

interface PullMeasurementPayload {
  type: typeof QUEUE_MESSAGE_PATTERNS.SP_VENDOR_PULL_MEASUREMENT;
  siteId: string;
}

interface PullAlertPayload {
  type: typeof QUEUE_MESSAGE_PATTERNS.SP_VENDOR_PULL_ALERT;
  siteId: string;
}

/**
 * Worker controller for processing SP Vendor pull requests from RabbitMQ
 * Receives pull requests and fetches data from SP Vendor API
 * Routes measurements and alerts to appropriate insert workers based on category4S
 */
@Controller()
export class SpVendorPullWorker implements OnModuleInit {
  private readonly logger = new Logger(SpVendorPullWorker.name);

  constructor(
    private readonly spVendorPullService: SpVendorPullService,
  ) {}

  onModuleInit(): void {
    this.logger.log('SP Vendor Pull Worker Controller initialized');
  }

  /**
   * Handle pull measurement messages
   * Pattern: sp_vendor.pull.measurement
   */
  @MessagePatternIfEnabled(QUEUE_MESSAGE_PATTERNS.SP_VENDOR_PULL_MEASUREMENT)
  async handlePullMeasurements(
    @Payload() message: PullMeasurementPayload,
    @Ctx() context: RmqContext,
  ): Promise<void> {
    this.logger.log(
      `[PULL_WORKER] Received message on pattern: ${QUEUE_MESSAGE_PATTERNS.SP_VENDOR_PULL_MEASUREMENT}`,
    );
    const { siteId } = message;
    const channel = context.getChannelRef();
    const originalMsg = context.getMessage();
    try {
      if (!siteId) {
        throw new InternalServerErrorException('Missing siteId in pull message');
      }
      await this.spVendorPullService.handlePullMeasurements(siteId);
      channel.ack(originalMsg);
    } catch (error) {
      this.logger.error(
        `Failed to pull measurements for site ${siteId}: ${(error as Error)?.message ?? error}`,
      );
      channel.ack(originalMsg);
    }
  }

  /**
   * Handle pull alert messages
   * Pattern: sp_vendor.pull.alert
   */
  @MessagePatternIfEnabled(QUEUE_MESSAGE_PATTERNS.SP_VENDOR_PULL_ALERT)
  async handlePullAlerts(
    @Payload() message: PullAlertPayload,
    @Ctx() context: RmqContext,
  ): Promise<void> {
    this.logger.log(
      `[PULL_WORKER] Received message on pattern: ${QUEUE_MESSAGE_PATTERNS.SP_VENDOR_PULL_ALERT}`,
    );
    const { siteId } = message;
    const channel = context.getChannelRef();
    const originalMsg = context.getMessage();
    try {
      if (!siteId) {
        throw new InternalServerErrorException('Missing siteId in pull message');
      }
      await this.spVendorPullService.handlePullAlerts(siteId);
      channel.ack(originalMsg);
    } catch (error) {
      this.logger.error(
        `Failed to pull alerts for site ${siteId}: ${(error as Error)?.message ?? error}`,
      );
      channel.ack(originalMsg);
    }
  }
}
