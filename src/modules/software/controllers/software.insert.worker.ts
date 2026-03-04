import { Controller, InternalServerErrorException, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Payload, Ctx, RmqContext } from '@nestjs/microservices';
import { QUEUE_MESSAGE_PATTERNS } from 'src/common/constants/message-patterns.constant';
import { Category4SSoftwareType } from 'src/common/constants/category4s.constant';
import { SoftwareService } from '../services/software.service';
import { AddSoftwareItemDto } from '../dto/add-software.dto';
import { executeWithRetry } from 'src/common/messaging/rabbitmq-consumer-retry.handler';
import { MessagePatternIfEnabled } from 'src/common/decorators/message-pattern-enabled.decorator';

interface InsertSoftwarePayload {
  type: string;
  category4S: Category4SSoftwareType;
  data: AddSoftwareItemDto[];
  siteId: string;
}

/**
 * Worker controller for processing software data insert messages from RabbitMQ
 * Handles all software categories (e-permit, digital-tracking, vr-training)
 * Uses the unified addSoftwareData() method from SoftwareService
 */
@Controller()
export class SoftwareInsertWorker implements OnModuleInit {
  private readonly logger = new Logger(SoftwareInsertWorker.name);

  constructor(
    private readonly softwareService: SoftwareService,
    private readonly configService: ConfigService,
  ) {}

  onModuleInit(): void {
    this.logger.log('Software Insert Worker Controller initialized');
  }

  /**
   * Handle insert software data messages as batch
   * Pattern: software.insert.data
   * Receives array of AddSoftwareItemDto and processes via softwareService.addSoftwareData()
   */
  @MessagePatternIfEnabled(QUEUE_MESSAGE_PATTERNS.SOFTWARE_INSERT_DATA)
  async handleInsertSoftware(
    @Payload() message: InsertSoftwarePayload,
    @Ctx() context: RmqContext,
  ): Promise<void> {
    this.logger.log(
      `[INSERT_WORKER] Received message on pattern: ${QUEUE_MESSAGE_PATTERNS.SOFTWARE_INSERT_DATA}`,
    );
    const { siteId, category4S, data: items } = message;

    await executeWithRetry(context, this.configService, this.logger, async () => {
      if (!siteId) {
        throw new InternalServerErrorException('Missing siteId in software message');
      }
      if (!category4S) {
        throw new InternalServerErrorException('Missing category4S in software message');
      }
      if (!Array.isArray(items) || items.length === 0) {
        throw new InternalServerErrorException('Invalid or empty software items array in message');
      }

      await this.softwareService.addSoftwareData(category4S, items);
      this.logger.log(
        `Bulk upserted ${items.length} software items for site ${siteId}, category4S: ${category4S}`,
      );
    });
  }
}
