import { Controller, InternalServerErrorException, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Ctx, MessagePattern, Payload, RmqContext } from '@nestjs/microservices';
import { QUEUE_MESSAGE_PATTERNS } from 'src/common/constants/message-patterns.constant';
import {
  LatestMeasurementsService,
  LatestMeasurementPayload,
} from '../services/latest-measurements.service';
import { executeWithRetry } from 'src/common/messaging/rabbitmq-consumer-retry.handler';
import { MessagePatternIfEnabled } from 'src/common/decorators/message-pattern-enabled.decorator';

interface UpdateDeviceLatestMeasurementsPayload {
  type: string;
  data: any[];
  siteId: string;
}

@Controller()
export class MeasurementsLatestWorker implements OnModuleInit {
  private readonly logger = new Logger(MeasurementsLatestWorker.name);

  constructor(
    private readonly latestMeasurementsService: LatestMeasurementsService,
    private readonly configService: ConfigService,
  ) {}

  onModuleInit(): void {
    this.logger.log('Measurements Latest Worker Controller initialized');
  }

  @MessagePatternIfEnabled(QUEUE_MESSAGE_PATTERNS.UPDATE_DEVICE_LATEST_MEASUREMENTS)
  async handleUpdateLatestMeasurements(
    @Payload() message: UpdateDeviceLatestMeasurementsPayload,
    @Ctx() context: RmqContext,
  ): Promise<void> {
    this.logger.log(
      `[LATEST_WORKER] Received message on pattern: ${QUEUE_MESSAGE_PATTERNS.UPDATE_DEVICE_LATEST_MEASUREMENTS}`,
    );
    const { siteId, data } = message;

    await executeWithRetry(context, this.configService, this.logger, async () => {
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
    });
  }
}

