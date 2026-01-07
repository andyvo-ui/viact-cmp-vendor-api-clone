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
import { AiMonitoringAlertsService } from '../services/ai-monitoring-alerts.service';
import { AiMonitoringMeasurementsService } from '../services/ai-monitoring-measurements.service';

interface PullMessagePayload {
  type: (typeof QUEUE_MESSAGE_PATTERNS)[keyof typeof QUEUE_MESSAGE_PATTERNS];
  siteId: string;
}

/**
 * Worker controller for processing AI monitoring messages from RabbitMQ
 * Receives batch messages and processes them as bulk database operations
 * Supports competing consumers pattern for horizontal scaling
 */
@Controller()
export class AiMonitoringPullWorker implements OnModuleInit {
  private readonly logger = new Logger(AiMonitoringPullWorker.name);

  constructor(
    private readonly aiMonitoringDevicesService: AiMonitoringDevicesService,
    private readonly aiMonitoringAlertsService: AiMonitoringAlertsService,
    private readonly aiMonitoringMeasurementsService: AiMonitoringMeasurementsService,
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

  /**
   * Handle pull alert messages
   * Pattern: ai_monitoring.pull.alert
   */
  @MessagePattern(QUEUE_MESSAGE_PATTERNS.AI_MONITORING_PULL_ALERT)
  async handlePullAlerts(
    @Payload() message: PullMessagePayload,
    @Ctx() context: RmqContext,
  ): Promise<void> {
    this.logger.log(
      `[PULL_WORKER] Received message on pattern: ${QUEUE_MESSAGE_PATTERNS.AI_MONITORING_PULL_ALERT}`,
    );
    const { siteId } = message;
    const channel = context.getChannelRef();
    const originalMsg = context.getMessage();
    try {
      if (!siteId) {
        throw new InternalServerErrorException('Missing siteId in pull message');
      }
      await this.aiMonitoringAlertsService.handlePullAlerts(siteId);
      channel.ack(originalMsg);
    } catch (error) {
      this.logger.error(`Failed to pull AI Monitoring alerts for site ${siteId}: ${error.message}`);
      channel.nack(originalMsg, false, true);
    }
  }

  /**
   * Handle pull measurement messages
   * Pattern: ai_monitoring.pull.measurement
   */
  @MessagePattern(QUEUE_MESSAGE_PATTERNS.AI_MONITORING_PULL_MEASUREMENT)
  async handlePullMeasurements(
    @Payload() message: PullMessagePayload,
    @Ctx() context: RmqContext,
  ): Promise<void> {
    this.logger.log(
      `[PULL_WORKER] Received message on pattern: ${QUEUE_MESSAGE_PATTERNS.AI_MONITORING_PULL_MEASUREMENT}`,
    );
    const { siteId } = message;
    const channel = context.getChannelRef();
    const originalMsg = context.getMessage();
    try {
      if (!siteId) {
        throw new InternalServerErrorException('Missing siteId in pull message');
      }
      await this.aiMonitoringMeasurementsService.handlePullMeasurements(siteId);
      channel.ack(originalMsg);
    } catch (error) {
      this.logger.error(
        `Failed to pull AI Monitoring measurements for site ${siteId}: ${error.message}`,
      );
      channel.nack(originalMsg, false, true);
    }
  }
}
