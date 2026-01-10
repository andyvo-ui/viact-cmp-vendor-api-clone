import {
  Controller,
  Inject,
  InternalServerErrorException,
  Logger,
  OnModuleInit,
} from '@nestjs/common';
import { MessagePattern, Payload, Ctx, RmqContext } from '@nestjs/microservices';
import { QUEUE_MESSAGE_PATTERNS } from 'src/common/constants/message-patterns.constant';
import { CATEGORY_4S } from 'src/common/constants/category4s.constant';
import { AiMonitoringDevicesService } from '../services/ai-monitoring-devices.service';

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
    private readonly aiMonitoringDevicesService: AiMonitoringDevicesService,
  ) {}

  onModuleInit(): void {
    this.logger.log('AI Monitoring Pull Worker Controller initialized');
  }

  /**
   * Handle pull device messages
   * Pattern: ai_monitoring.pull.device
   */
  @MessagePattern(QUEUE_MESSAGE_PATTERNS.AI_MONITORING_PULL_DEVICE)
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
      await this.aiMonitoringDevicesService.handlePullDevices(siteId, CATEGORY_4S.AI_MONITORING);
      channel.ack(originalMsg);
    } catch (error) {
      this.logger.error(
        `Failed to pull AI Monitoring devices for site ${siteId}: ${error.message}`,
      );
      channel.nack(originalMsg, false, true);
    }
  }
}
