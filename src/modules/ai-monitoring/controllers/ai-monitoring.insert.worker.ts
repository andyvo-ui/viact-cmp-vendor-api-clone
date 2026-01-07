import { Controller, InternalServerErrorException, Logger, OnModuleInit } from '@nestjs/common';
import { MessagePattern, Payload, Ctx, RmqContext } from '@nestjs/microservices';
import { AiMonitoringAlertsService } from '../services/ai-monitoring-alerts.service';
import { AiMonitoringDevicesService } from '../services/ai-monitoring-devices.service';
import { AiMonitoringMeasurementsService } from '../services/ai-monitoring-measurements.service';
import { PushAiAlertDto } from '../dto/push.ai-alert.param.dto';
import { PushAlertVideoDto } from '../dto/push.alert-video.param.dto';
import { UpdateAiAlertHandlingStatusDto } from '../dto/update.ai-alert-handling-status.param.dto';
import { PushAiMonitoringDeviceDto } from '../dto/push.ai-monitoring-device.param.dto';
import { PushAiMonitoringMeasurementDto } from '../dto/push.ai-monitoring-measurement.param.dto';
import {
  QUEUE_MESSAGE_PATTERNS,
  AI_MONITORING_MESSAGE_TYPES,
} from 'src/common/constants/message-patterns.constant';

export interface InsertMessagePayload {
  type: (typeof AI_MONITORING_MESSAGE_TYPES)[keyof typeof AI_MONITORING_MESSAGE_TYPES];
  data:
    | PushAiAlertDto[]
    | PushAlertVideoDto[]
    | UpdateAiAlertHandlingStatusDto[]
    | PushAiMonitoringDeviceDto[]
    | PushAiMonitoringMeasurementDto[];
  siteId: string;
}

/**
 * Worker controller for processing AI monitoring messages from RabbitMQ
 * Receives batch messages and processes them as bulk database operations
 * Supports competing consumers pattern for horizontal scaling
 */
@Controller()
export class AiMonitoringInsertWorker implements OnModuleInit {
  private readonly logger = new Logger(AiMonitoringInsertWorker.name);
  constructor(
    private readonly aiMonitoringAlertsService: AiMonitoringAlertsService,
    private readonly aiMonitoringDevicesService: AiMonitoringDevicesService,
    private readonly aiMonitoringMeasurementsService: AiMonitoringMeasurementsService,
  ) {}

  onModuleInit(): void {
    this.logger.log('AI Monitoring Insert Worker Controller initialized');
  }

  /**
   * Handle insert messages as batch
   * Pattern: ai_monitoring.sync.alert
   * Receives array of alerts and processes as bulk insert
   */
  @MessagePattern(QUEUE_MESSAGE_PATTERNS.AI_MONITORING_ALERT)
  async handleInsertAlerts(
    @Payload() message: InsertMessagePayload,
    @Ctx() context: RmqContext,
  ): Promise<void> {
    this.logger.log(
      `[INSERT_WORKER] Received message on pattern: ${QUEUE_MESSAGE_PATTERNS.AI_MONITORING_ALERT}`,
    );
    const { siteId, data: alerts } = message;
    const channel = context.getChannelRef();
    const originalMsg = context.getMessage();

    try {
      if (!siteId) {
        throw new InternalServerErrorException('Missing siteId in insert message');
      }
      if (!Array.isArray(alerts) || alerts.length === 0) {
        throw new InternalServerErrorException('Invalid or empty alerts array in insert message');
      }

      await this.aiMonitoringAlertsService.createBatch(alerts as PushAiAlertDto[], siteId);
      this.logger.log(`Bulk inserted ${alerts.length} alerts for site ${siteId}`);
      // mark message as acknowledged
      channel.ack(originalMsg);
    } catch (error) {
      this.logger.error(`Failed to bulk insert alerts for site ${siteId}: ${error.message}`);
      // requeue message
      channel.nack(originalMsg, false, true);
    }
  }

  /**
   * Handle alert video messages as batch
   * Pattern: ai_monitoring.sync.alert_video
   * Receives array of videos and processes as bulk update
   */
  @MessagePattern(QUEUE_MESSAGE_PATTERNS.AI_MONITORING_ALERT_VIDEO)
  async handleUpdateAlertVideos(
    @Payload() message: InsertMessagePayload,
    @Ctx() context: RmqContext,
  ): Promise<void> {
    this.logger.log(
      `[INSERT_WORKER] Received message on pattern: ${QUEUE_MESSAGE_PATTERNS.AI_MONITORING_ALERT_VIDEO}`,
    );
    const { siteId, data: videos } = message;
    const channel = context.getChannelRef();
    const originalMsg = context.getMessage();

    try {
      if (!siteId) {
        throw new InternalServerErrorException('Missing siteId in alert_video message');
      }

      if (!Array.isArray(videos) || videos.length === 0) {
        throw new InternalServerErrorException(
          'Invalid or empty videos array in alert_video message',
        );
      }

      await this.aiMonitoringAlertsService.updateAlertsVideo(videos as PushAlertVideoDto[], siteId);
      this.logger.log(`Bulk updated ${videos.length} alert videos for site ${siteId}`);
      channel.ack(originalMsg);
    } catch (error) {
      this.logger.error(`Failed to bulk update alert videos for site ${siteId}: ${error.message}`);
      channel.nack(originalMsg, false, true); // requeue message
    }
  }

  /**
   * Handle alert handling status messages as batch
   * Pattern: ai_monitoring.sync.alert_handling_status
   * Receives array of status updates and processes as bulk update
   */
  @MessagePattern(QUEUE_MESSAGE_PATTERNS.AI_MONITORING_ALERT_HANDLING_STATUS)
  async handleUpdateAlertHandlingStatus(
    @Payload() message: InsertMessagePayload,
    @Ctx() context: RmqContext,
  ): Promise<void> {
    this.logger.log(
      `[INSERT_WORKER] Received message on pattern: ${QUEUE_MESSAGE_PATTERNS.AI_MONITORING_ALERT_HANDLING_STATUS}`,
    );

    const { siteId, data: statuses } = message;
    const channel = context.getChannelRef();
    const originalMsg = context.getMessage();

    try {
      if (!siteId) {
        throw new InternalServerErrorException('Missing siteId in alert_handling_status message');
      }
      if (!Array.isArray(statuses) || statuses.length === 0) {
        throw new InternalServerErrorException(
          'Invalid or empty statuses array in alert_handling_status message',
        );
      }

      await this.aiMonitoringAlertsService.updateHandlingStatus(
        statuses as UpdateAiAlertHandlingStatusDto[],
        siteId,
      );
      this.logger.log(`Bulk updated ${statuses.length} alert statuses for site ${siteId}`);
      channel.ack(originalMsg);
    } catch (error) {
      this.logger.error(
        `Failed to bulk update alert statuses for site ${siteId}: ${error.message}`,
      );
      // requeue message
      channel.nack(originalMsg, false, true);
    }
  }

  /**
   * Handle device messages as batch
   * Pattern: ai_monitoring.sync.device
   * Receives array of devices and processes as bulk upsert
   */
  @MessagePattern(QUEUE_MESSAGE_PATTERNS.AI_MONITORING_DEVICE)
  async handleInsertDevices(
    @Payload() message: InsertMessagePayload,
    @Ctx() context: RmqContext,
  ): Promise<void> {
    this.logger.log(
      `[INSERT_WORKER] Received message on pattern: ${QUEUE_MESSAGE_PATTERNS.AI_MONITORING_DEVICE}`,
    );
    const { siteId, data: devices } = message;
    const channel = context.getChannelRef();
    const originalMsg = context.getMessage();

    try {
      if (!siteId) {
        throw new InternalServerErrorException('Missing siteId in device message');
      }
      if (!Array.isArray(devices) || devices.length === 0) {
        throw new InternalServerErrorException('Invalid or empty devices array in device message');
      }

      await this.aiMonitoringDevicesService.upsertDevices(devices as PushAiMonitoringDeviceDto[]);
      this.logger.log(`Bulk upserted ${devices.length} ai_monitoring devices for site ${siteId}`);
      channel.ack(originalMsg);
    } catch (error) {
      this.logger.error(`Failed to bulk upsert ai_monitoring devices for site ${siteId}: ${error.message}`);
      channel.nack(originalMsg, false, true);
    }
  }

  /**
   * Handle measurement messages as batch
   * Pattern: ai_monitoring.sync.measurement
   * Receives array of measurements and processes as bulk insert
   */
  @MessagePattern(QUEUE_MESSAGE_PATTERNS.AI_MONITORING_MEASUREMENT)
  async handleInsertMeasurements(
    @Payload() message: InsertMessagePayload,
    @Ctx() context: RmqContext,
  ): Promise<void> {
    this.logger.log(
      `[INSERT_WORKER] Received message on pattern: ${QUEUE_MESSAGE_PATTERNS.AI_MONITORING_MEASUREMENT}`,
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

      await this.aiMonitoringMeasurementsService.createBatch(
        measurements as PushAiMonitoringMeasurementDto[],
      );
      this.logger.log(`Bulk inserted ${measurements.length} measurements for site ${siteId}`);
      channel.ack(originalMsg);
    } catch (error) {
      this.logger.error(`Failed to bulk insert measurements for site ${siteId}: ${error.message}`);
      channel.nack(originalMsg, false, true);
    }
  }
}
