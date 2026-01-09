import { Controller, InternalServerErrorException, Logger, OnModuleInit } from '@nestjs/common';
import { MessagePattern, Payload, Ctx, RmqContext } from '@nestjs/microservices';
import { ConfinedSpaceMeasurementsService } from '../services/confined-space-measurements.service';
import { QUEUE_MESSAGE_PATTERNS } from 'src/common/constants/message-patterns.constant';

export interface InsertMeasurementPayload {
  type: string;
  data: any[];
  siteId: string;
}

/**
 * Worker controller for processing Confined Space measurements from RabbitMQ
 * Receives batch messages and processes them as bulk database operations
 */
@Controller()
export class ConfinedSpaceInsertWorker implements OnModuleInit {
  private readonly logger = new Logger(ConfinedSpaceInsertWorker.name);

  constructor(
    private readonly confinedSpaceMeasurementsService: ConfinedSpaceMeasurementsService,
  ) {}

  onModuleInit(): void {
    this.logger.log('Confined Space Insert Worker Controller initialized');
  }

  /**
   * Handle measurement messages as batch
   * Pattern: confined_space.insert.measurement
   * Receives array of measurements and processes as bulk insert
   */
  @MessagePattern(QUEUE_MESSAGE_PATTERNS.CONFINED_SPACE_MEASUREMENT)
  async handleInsertMeasurements(
    @Payload() message: InsertMeasurementPayload,
    @Ctx() context: RmqContext,
  ): Promise<void> {
    this.logger.log(
      `[INSERT_WORKER] Received message on pattern: ${QUEUE_MESSAGE_PATTERNS.CONFINED_SPACE_MEASUREMENT}`,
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

      await this.confinedSpaceMeasurementsService.createBatch(measurements);
      this.logger.log(`Bulk inserted ${measurements.length} measurements for site ${siteId}`);
      channel.ack(originalMsg);
    } catch (error) {
      this.logger.error(`Failed to bulk insert measurements for site ${siteId}: ${error.message}`);
      channel.nack(originalMsg, false, true);
    }
  }
}
