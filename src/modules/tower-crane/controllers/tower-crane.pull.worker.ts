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
 * Worker controller for processing Tower Crane pull messages from RabbitMQ
 * Handles pulling devices from SP Vendor API
 */
@Controller()
export class TowerCranePullWorker implements OnModuleInit {
  private readonly logger = new Logger(TowerCranePullWorker.name);

  constructor(
    private readonly spVendorPullService: SpVendorPullService,
    @Inject('MESSAGE_BROKER')
    private readonly messageBroker: IMessageBroker,
  ) {}

  onModuleInit(): void {
    this.logger.log('Tower Crane Pull Worker Controller initialized');
  }

  /**
   * Handle pull device messages
   * Pattern: tower_crane.pull.device
   */
  @MessagePatternIfEnabled(QUEUE_MESSAGE_PATTERNS.TOWER_CRANE_PULL_DEVICE)
  async handlePullDevices(
    @Payload() message: PullMessagePayload,
    @Ctx() context: RmqContext,
  ): Promise<void> {
    this.logger.log(
      `[PULL_WORKER] Received message on pattern: ${QUEUE_MESSAGE_PATTERNS.TOWER_CRANE_PULL_DEVICE}`,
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
        CATEGORY_4S.TOWER_CRANE,
        (data, pulledSiteId) => {
          this.messageBroker.publish(QUEUE_MESSAGE_PATTERNS.IOT_DEVICE_4S, {
            type: 'device',
            data: data.list,
            siteId: pulledSiteId,
          });
        },
      );
      channel.ack(originalMsg);
    } catch (error) {
      this.logger.error(
        `Failed to pull Tower Crane devices for site ${siteId}: ${
          (error as Error)?.message ?? error
        }`,
      );
      channel.ack(originalMsg);
    }
  }
}
