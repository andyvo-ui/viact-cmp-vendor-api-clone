import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { DeviceLatestMeasurement } from 'src/database/models/device-latest-measurement.model';

export interface LatestMeasurementPayload {
  siteId: string;
  cicSiteId?: number;
  deviceSn: string;
  category4S: string;
  pushTime: Date;
  observedAt?: Date | null;
  measurementType: string;
  dataType: string;
  value: string;
  unit: string;
  metadata?: Record<string, unknown> | null;
}

@Injectable()
export class LatestMeasurementsService {
  private readonly logger = new Logger(LatestMeasurementsService.name);

  constructor(
    @InjectModel(DeviceLatestMeasurement)
    private readonly latestMeasurementModel: typeof DeviceLatestMeasurement,
  ) {}

  async upsertLatestBatch(latestDtos: LatestMeasurementPayload[]): Promise<void> {
    console.log('latestDtos', latestDtos);
    if (!Array.isArray(latestDtos) || latestDtos.length === 0) {
      return;
    }

    const groupedByKey: Record<string, LatestMeasurementPayload> = {};

    latestDtos.forEach((dto) => {
      const key = this.buildKey(dto);
      const existing = groupedByKey[key];
      if (!existing) {
        groupedByKey[key] = dto;
        return;
      }

      const existingObserved = existing.observedAt ?? existing.pushTime;
      const incomingObserved = dto.observedAt ?? dto.pushTime;
      if (incomingObserved > existingObserved) {
        groupedByKey[key] = dto;
      }
    });

    const payloads = Object.values(groupedByKey).map((dto) => ({
      siteId: dto.siteId,
      cicSiteId: dto.cicSiteId ?? null,
      deviceSn: dto.deviceSn,
      category4S: dto.category4S,
      measurementType: dto.measurementType,
      dataType: dto.dataType,
      value: dto.value,
      unit: dto.unit,
      pushTime: dto.pushTime,
      observedAt: dto.observedAt ?? null,
      metadata: dto.metadata ?? null,
    }));

    await this.latestMeasurementModel.bulkCreate(payloads, {
      updateOnDuplicate: [
        'dataType',
        'value',
        'unit',
        'pushTime',
        'observedAt',
        'metadata',
        'updatedAt',
      ],
    });

    this.logger.log(`Upserted ${payloads.length} latest measurements`);
  }

  private buildKey(dto: LatestMeasurementPayload): string {
    return `${dto.siteId}|${dto.deviceSn}|${dto.category4S}|${dto.measurementType}`;
  }
}
