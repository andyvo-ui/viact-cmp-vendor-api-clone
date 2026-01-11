import { Controller, InternalServerErrorException, Logger, OnModuleInit } from '@nestjs/common';
import { MessagePattern, Payload, Ctx, RmqContext } from '@nestjs/microservices';
import { DevicesService } from '../services/devices.service';
import { PushDeviceDto } from '../dto/push-device.dto';
import { QUEUE_MESSAGE_PATTERNS } from 'src/common/constants/message-patterns.constant';

export interface InsertDevicePayload {
  type: string;
  data: PushDeviceDto[];
  siteId: string;
}

/**
 * Unified worker controller for processing IoT device data from RabbitMQ
 * Receives raw PushDeviceDto[] and delegates to devicesService.pushDevices()
 * which handles conversion and routing to appropriate module services
 */
@Controller()
export class DevicesInsertWorker implements OnModuleInit {
  private readonly logger = new Logger(DevicesInsertWorker.name);

  constructor(private readonly devicesService: DevicesService) {}

  onModuleInit(): void {
    this.logger.log('Devices Insert Worker Controller initialized');
  }

  /**
   * Handle device messages as batch
   * Pattern: iot_device_4s.insert.device
   * Receives array of PushDeviceDto and processes via devicesService.pushDevices()
   */
  @MessagePattern(QUEUE_MESSAGE_PATTERNS.IOT_DEVICE_4S)
  async handleInsertDevices(
    @Payload() message: InsertDevicePayload,
    @Ctx() context: RmqContext,
  ): Promise<void> {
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

      // Extract category4S from devices for logging
      const category4S = devices[0]?.category4S || 'unknown';
      const uniqueCategories = [...new Set(devices.map((d) => d.category4S).filter(Boolean))];

      this.logger.log(
        `[INSERT_WORKER] Received message on pattern: ${QUEUE_MESSAGE_PATTERNS.IOT_DEVICE_4S}, category4S: ${category4S}, categories: [${uniqueCategories.join(', ')}], count: ${devices.length}, siteId: ${siteId}`,
      );

      await this.devicesService.pushDevices(devices);
      this.logger.log(
        `Bulk upserted ${devices.length} devices for site ${siteId}, category4S: ${category4S}`,
      );
      channel.ack(originalMsg);
    } catch (error) {
      const category4S = devices?.[0]?.category4S || 'unknown';
      this.logger.error(
        `Failed to bulk upsert devices for site ${siteId}, category4S: ${category4S}: ${error.message}`,
      );
      channel.nack(originalMsg, false, true);
    }
  }
}
