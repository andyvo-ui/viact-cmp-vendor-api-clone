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
import { CATEGORY_4S_SOFTWARE } from 'src/common/constants/category4s.constant';
import { SpVendorPullService } from 'src/sp-vendor/sp-vendor-pull.service';
import { IMessageBroker } from 'src/common/interfaces/message-broker.interface';

interface PullMessagePayload {
  type: (typeof QUEUE_MESSAGE_PATTERNS)[keyof typeof QUEUE_MESSAGE_PATTERNS];
  siteId: string;
}

/**
 * Worker controller for processing Digital Tracking pull messages from RabbitMQ
 * Handles pulling devices from SP Vendor API
 */
@Controller()
export class DigitalTrackingPullWorker implements OnModuleInit {
  private readonly logger = new Logger(DigitalTrackingPullWorker.name);

  constructor(
    private readonly spVendorPullService: SpVendorPullService,
    @Inject('MESSAGE_BROKER')
    private readonly messageBroker: IMessageBroker,
  ) {}

  onModuleInit(): void {
    this.logger.log('Digital Tracking Pull Worker Controller initialized');
  }

  /**
   * Handle pull software data messages
   * Pattern: digitalised_tracking_system.pull.data
   */
  @MessagePatternIfEnabled(QUEUE_MESSAGE_PATTERNS.DIGITALISED_TRACKING_SYSTEM_PULL_DATA)
  async handlePullData(
    @Payload() message: PullMessagePayload,
    @Ctx() context: RmqContext,
  ): Promise<void> {
    this.logger.log(
      `[PULL_WORKER] Received message on pattern: ${QUEUE_MESSAGE_PATTERNS.DIGITALISED_TRACKING_SYSTEM_PULL_DATA}`,
    );
    const { siteId } = message;
    const channel = context.getChannelRef();
    const originalMsg = context.getMessage();
    try {
      if (!siteId) {
        throw new InternalServerErrorException('Missing siteId in pull message');
      }
      await this.spVendorPullService.handlePullSoftwareData(
        siteId,
        CATEGORY_4S_SOFTWARE.DIGITALISED_TRACKING_SYSTEM,
        (data, pulledSiteId) => {
          this.messageBroker.publish(QUEUE_MESSAGE_PATTERNS.SOFTWARE_INSERT_DATA, {
            type: 'software',
            category4S: CATEGORY_4S_SOFTWARE.DIGITALISED_TRACKING_SYSTEM,
            data: data.list,
            siteId: pulledSiteId,
          });
        },
      );
      channel.ack(originalMsg);
    } catch (error) {
      this.logger.error(
        `Failed to pull Digital Tracking data for site ${siteId}: ${
          (error as Error)?.message ?? error
        }`,
      );
      channel.ack(originalMsg);
    }
  }
}
