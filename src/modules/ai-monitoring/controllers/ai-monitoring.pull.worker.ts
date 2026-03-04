import {
  Controller,
  InternalServerErrorException,
  Logger,
  OnModuleInit,
  Inject,
} from '@nestjs/common';
import { Payload, Ctx, RmqContext } from '@nestjs/microservices';
import { QUEUE_MESSAGE_PATTERNS } from 'src/common/constants/message-patterns.constant';
import { MessagePatternIfEnabled } from 'src/common/decorators/message-pattern-enabled.decorator';
import { CATEGORY_4S } from 'src/common/constants/category4s.constant';
import { SpVendorPullService } from 'src/sp-vendor/sp-vendor-pull.service';
import { IMessageBroker } from 'src/common/interfaces/message-broker.interface';

interface PullMessagePayload {
  type: (typeof QUEUE_MESSAGE_PATTERNS)[keyof typeof QUEUE_MESSAGE_PATTERNS];
  siteId: string;
}

/**
 * Worker controller for processing AI monitoring pull messages from RabbitMQ
 * Handles pulling devices from SP Vendor API
 * Note: Measurements and alerts are handled by SP Vendor Pull Worker
 */
@Controller()
export class AiMonitoringPullWorker implements OnModuleInit {
  private readonly logger = new Logger(AiMonitoringPullWorker.name);

  constructor(
    private readonly spVendorPullService: SpVendorPullService,
    @Inject('MESSAGE_BROKER')
    private readonly messageBroker: IMessageBroker,
  ) { }

  onModuleInit(): void {
    this.logger.log('AI Monitoring Pull Worker Controller initialized');
  }

  /**
   * Handle pull device messages
   * Pattern: ai_monitoring.pull.device
   */
  @MessagePatternIfEnabled(QUEUE_MESSAGE_PATTERNS.AI_MONITORING_PULL_DEVICE)
  async handlePullDevices(
    @Payload() message: PullMessagePayload,
    @Ctx() context: RmqContext,
  ): Promise<void> {
    this.logger.log(
      `[PULL_WORKER] Received message on pattern: ${QUEUE_MESSAGE_PATTERNS.AI_MONITORING_PULL_DEVICE}`,
    );
    const { siteId } = message;
    const channel = context.getChannelRef();
    const originalMsg = context.getMessage();
    try {
      if (!siteId) {
        throw new InternalServerErrorException('Missing siteId in pull message');
      }
      await this.spVendorPullService.handlePullDevices(
        siteId,
        CATEGORY_4S.AI_MONITORING,
        (data, siteId) => {
          this.messageBroker.publish(QUEUE_MESSAGE_PATTERNS.IOT_DEVICE_4S, {
            type: 'device',
            data: data.list,
            siteId: siteId,
          });
        },
      );
      channel.ack(originalMsg);
    } catch (error) {
      this.logger.error(
        `Failed to pull AI Monitoring devices for site ${siteId}: ${(error as Error)?.message ?? error
        }`,
      );
      channel.ack(originalMsg);
    }
  }
}
