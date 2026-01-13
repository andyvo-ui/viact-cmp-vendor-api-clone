import { Controller, InternalServerErrorException, Logger, OnModuleInit } from '@nestjs/common';
import { Ctx, MessagePattern, Payload, RmqContext } from '@nestjs/microservices';
import { QUEUE_MESSAGE_PATTERNS } from 'src/common/constants/message-patterns.constant';
import { LatestMeasurementsService, LatestMeasurementPayload } from '../services/latest-measurements.service';

interface UpdateDeviceLatestMeasurementsPayload {
  type: string;
  data: any[];
  siteId: string;
}

@Controller()
export class MeasurementsLatestWorker implements OnModuleInit {
  private readonly logger = new Logger(MeasurementsLatestWorker.name);

  constructor(private readonly latestMeasurementsService: LatestMeasurementsService) {}

  onModuleInit(): void {
    this.logger.log('Measurements Latest Worker Controller initialized');
  }

  @MessagePattern(QUEUE_MESSAGE_PATTERNS.UPDATE_DEVICE_LATEST_MEASUREMENTS)
  async handleUpdateLatestMeasurements(
    @Payload() message: UpdateDeviceLatestMeasurementsPayload,
    @Ctx() context: RmqContext,
  ): Promise<void> {
    this.logger.log(
      `[LATEST_WORKER] Received message on pattern: ${QUEUE_MESSAGE_PATTERNS.UPDATE_DEVICE_LATEST_MEASUREMENTS}`,
    );
    const { siteId, data } = message;
    const channel = context.getChannelRef();
    const originalMsg = context.getMessage();

    try {
      if (!siteId) {
        throw new InternalServerErrorException('Missing siteId in latest measurement message');
      }
      if (!Array.isArray(data) || data.length === 0) {
        throw new InternalServerErrorException(
          'Invalid or empty data array in latest measurement message',
        );
      }

      const latestPayloads: LatestMeasurementPayload[] = data.map((item: any) => ({
        siteId: item.siteId,
        cicSiteId: item.cicSiteId,
        deviceSn: item.deviceSn,
        category4S: item.category4S,
        pushTime: new Date(item.pushTime),
        observedAt: item.observedAt ? new Date(item.observedAt) : null,
        measurementType: item.measurement.type,
        dataType: item.measurement.dataType,
        value: String(item.measurement.value),
        unit: item.measurement.unit,
        metadata: item.metadata ?? null,
      }));

      await this.latestMeasurementsService.upsertLatestBatch(latestPayloads);
      this.logger.log(`Upserted latest measurements for site ${siteId} from queue`);
      channel.ack(originalMsg);
    } catch (error: any) {
      this.logger.error(
        `Failed to update latest measurements for site ${siteId}: ${error?.message ?? error}`,
      );
      channel.nack(originalMsg, false, true);
    }
  }
}

