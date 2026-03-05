import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { CATEGORY_4S } from 'src/common/constants/category4s.constant';
import { PushMeasurementDto } from '../dto/push-measurement.dto';
import { SmartMonitoringMeasurementsService } from '../../smart-monitoring/services/smart-monitoring-measurements.service';
import { AiMonitoringMeasurementsService } from '../../ai-monitoring/services/ai-monitoring-measurements.service';
import { TowerCraneMeasurementsService } from '../../tower-crane/services/tower-crane-measurements.service';
import { MobilePlantMeasurementsService } from '../../mobile-plant/services/mobile-plant-measurements.service';
import { ConfinedSpaceMeasurementsService } from '../../confined-space-monitoring/services/confined-space-measurements.service';
import { LockKeyMeasurementsService } from '../../lock-key-system/services/lock-key-measurements.service';
import { ScaffoldCouplerMeasurementsService } from '../../scaffold-coupler-monitoring/services/scaffold-coupler-measurements.service';
import { PushAiMonitoringMeasurementDto } from 'src/modules/ai-monitoring/dto/push.ai-monitoring-measurement.param.dto';
import { PushMeasurementDto as SmartMonitoringPushMeasurementDto } from 'src/modules/smart-monitoring/dto/push.measurement.param.dto';
import { LatestMeasurementsService, LatestMeasurementPayload } from './latest-measurements.service';
import { SitesService } from 'src/modules/sites/sites.service';

/**
 * Service for handling unified measurement push from SP vendor
 * API 6.1.1 Measurement-001 Push 4S IoT device's measurement continuously
 */
@Injectable()
export class MeasurementsService {
  private readonly logger = new Logger(MeasurementsService.name);

  constructor(
    private readonly smartMonitoringMeasurementsService: SmartMonitoringMeasurementsService,
    private readonly aiMonitoringMeasurementsService: AiMonitoringMeasurementsService,
    private readonly towerCraneMeasurementsService: TowerCraneMeasurementsService,
    private readonly mobilePlantMeasurementsService: MobilePlantMeasurementsService,
    private readonly confinedSpaceMeasurementsService: ConfinedSpaceMeasurementsService,
    private readonly lockKeyMeasurementsService: LockKeyMeasurementsService,
    private readonly scaffoldCouplerMeasurementsService: ScaffoldCouplerMeasurementsService,
    private readonly latestMeasurementsService: LatestMeasurementsService,
    private readonly sitesService: SitesService,
  ) {}

  /**
   * Push measurements from SP vendor payload
   * Routes to appropriate service based on category4S
   */
  async pushMeasurements(measurements: PushMeasurementDto[]): Promise<void> {
    if (!Array.isArray(measurements) || measurements.length === 0) {
      throw new BadRequestException('Request body must be a non-empty array of measurements');
    }

    const uniqueCicSiteIds = [
      ...new Set(
        measurements
          .map((dto) => dto.cicSiteId)
          .filter((id): id is number => id !== undefined && id !== null),
      ),
    ];
    if (uniqueCicSiteIds.length > 0) {
      await this.sitesService.validateCicSiteIds(uniqueCicSiteIds);
    }

    // Group measurements by category4S
    const measurementsByCategory = this.groupMeasurementsByCategory(measurements);

    // Process each category
    const promises: Promise<void>[] = [];

    for (const [category, categoryMeasurements] of Object.entries(measurementsByCategory)) {
      switch (category) {
        case CATEGORY_4S.SMART_MONITORING_DEVICE:
          promises.push(this.processSmartMonitoringMeasurements(categoryMeasurements));
          break;
        case CATEGORY_4S.AI_MONITORING:
          promises.push(this.processAiMonitoringMeasurements(categoryMeasurements));
          break;
        case CATEGORY_4S.TOWER_CRANE:
          promises.push(this.processTowerCraneMeasurements(categoryMeasurements));
          break;
        case CATEGORY_4S.MOBILE_PLANT_OPERATION:
          promises.push(this.processMobilePlantMeasurements(categoryMeasurements));
          break;
        case CATEGORY_4S.CONFINED_SPACE:
          promises.push(this.processConfinedSpaceMeasurements(categoryMeasurements));
          break;
        case CATEGORY_4S.LOCK_KEY:
          promises.push(this.processLockKeyMeasurements(categoryMeasurements));
          break;
        case CATEGORY_4S.SCAFFOLD_COUPLER:
          promises.push(this.processScaffoldCouplerMeasurements(categoryMeasurements));
          break;
        case CATEGORY_4S.MEWP:
        case CATEGORY_4S.OTHERS:
        case CATEGORY_4S.E_PERMIT:
        case CATEGORY_4S.DIGITALISED_TRACKING_SYSTEM:
        case CATEGORY_4S.VR_TRAINING:
          this.logger.warn(`${category} does not support measurements`);
          break;
        default:
          this.logger.warn(`Unsupported category4S: ${category}`);
          throw new BadRequestException(`Unsupported category4S: ${category}`);
      }
    }

    await Promise.all(promises);

    await this.updateLatestFromUnifiedPayload(measurements);
  }

  /**
   * Coerce measurement value based on dataType
   */
  private coerceMeasurementValue(rawValue: unknown, dataType: string): string | number {
    const normalized = (dataType || '').toLowerCase();
    if (normalized === 'number' || normalized === 'integer') {
      if (typeof rawValue === 'number') {
        return rawValue;
      }
      const num = Number(rawValue);
      return num;
    }
    if (normalized === 'string') {
      if (rawValue === null || rawValue === undefined) {
        return '';
      }
      return String(rawValue);
    }
    if (rawValue === null || rawValue === undefined) {
      return '';
    }
    return String(rawValue);
  }

  /**
   * Group measurements by category4S
   */
  private groupMeasurementsByCategory(
    measurements: PushMeasurementDto[],
  ): Record<string, PushMeasurementDto[]> {
    return measurements.reduce(
      (acc, measurement) => {
        const category = measurement.category4S;
        if (!acc[category]) {
          acc[category] = [];
        }
        acc[category].push(measurement);
        return acc;
      },
      {} as Record<string, PushMeasurementDto[]>,
    );
  }

  /**
   * Transform and process Smart Monitoring measurements
   */
  private async processSmartMonitoringMeasurements(
    measurements: PushMeasurementDto[],
  ): Promise<void> {
    // Flatten: each measurement item becomes a separate record
    const transformedMeasurements: SmartMonitoringPushMeasurementDto[] = measurements.flatMap(
      (measurement) =>
        measurement.measurements.map(
          (item) =>
            ({
              siteId: measurement.siteId,
              cicSiteId: measurement.cicSiteId,
              deviceSn: measurement.deviceSn,
              pushTime: measurement.pushAt,
              observedAt: item.observedAt,
              measurement: {
                type: item.metricType,
                dataType: item.dataType,
                value: this.coerceMeasurementValue(item.value, item.dataType),
                unit: item.unit,
              },
            }) as SmartMonitoringPushMeasurementDto,
        ),
    );
    await this.smartMonitoringMeasurementsService.createBatch(transformedMeasurements);
  }

  /**
   * Transform and process AI Monitoring measurements
   */
  private async processAiMonitoringMeasurements(measurements: PushMeasurementDto[]): Promise<void> {
    // Flatten: each measurement item becomes a separate record
    const transformedMeasurements = measurements.flatMap((measurement) =>
      measurement.measurements.map((item) => ({
        siteId: measurement.siteId,
        cicSiteId: measurement.cicSiteId,
        deviceSn: measurement.deviceSn,
        pushTime: measurement.pushAt,
        observedAt: item.observedAt,
        measurement: {
          type: item.metricType,
          dataType: item.dataType,
          value: this.coerceMeasurementValue(item.value, item.dataType),
          unit: item.unit,
        },
      })),
    );

    await this.aiMonitoringMeasurementsService.createBatch(
      transformedMeasurements as PushAiMonitoringMeasurementDto[],
    );
  }

  /**
   * Transform and process Tower Crane measurements
   */
  private async processTowerCraneMeasurements(measurements: PushMeasurementDto[]): Promise<void> {
    // Flatten: each measurement item becomes a separate record
    const transformedMeasurements = measurements.flatMap((measurement) =>
      measurement.measurements.map((item) => ({
        siteId: measurement.siteId,
        cicSiteId: measurement.cicSiteId,
        deviceSn: measurement.deviceSn,
        pushTime: measurement.pushAt,
        observedAt: item.observedAt,
        measurement: {
          type: item.metricType,
          dataType: item.dataType,
          value: this.coerceMeasurementValue(item.value, item.dataType),
          unit: item.unit,
        },
      })),
    );

    await this.towerCraneMeasurementsService.createBatch(transformedMeasurements as any);
  }

  /**
   * Transform and process Mobile Plant measurements
   */
  private async processMobilePlantMeasurements(measurements: PushMeasurementDto[]): Promise<void> {
    // Flatten: each measurement item becomes a separate record
    const transformedMeasurements = measurements.flatMap((measurement) =>
      measurement.measurements.map((item) => ({
        siteId: measurement.siteId,
        cicSiteId: measurement.cicSiteId,
        deviceSn: measurement.deviceSn,
        pushTime: measurement.pushAt,
        observedAt: item.observedAt,
        measurement: {
          type: item.metricType,
          dataType: item.dataType,
          value: this.coerceMeasurementValue(item.value, item.dataType),
          unit: item.unit,
        },
      })),
    );

    await this.mobilePlantMeasurementsService.createBatch(transformedMeasurements as any);
  }

  /**
   * Transform and process Confined Space measurements
   */
  private async processConfinedSpaceMeasurements(
    measurements: PushMeasurementDto[],
  ): Promise<void> {
    // Flatten: each measurement item becomes a separate record
    const transformedMeasurements = measurements.flatMap((measurement) =>
      measurement.measurements.map((item) => ({
        siteId: measurement.siteId,
        cicSiteId: measurement.cicSiteId,
        deviceSn: measurement.deviceSn,
        pushTime: measurement.pushAt,
        observedAt: item.observedAt,
        measurement: {
          type: item.metricType,
          dataType: item.dataType,
          value: this.coerceMeasurementValue(item.value, item.dataType),
          unit: item.unit,
        },
      })),
    );

    await this.confinedSpaceMeasurementsService.createBatch(transformedMeasurements as any);
  }

  /**
   * Transform and process Lock Key measurements
   */
  private async processLockKeyMeasurements(measurements: PushMeasurementDto[]): Promise<void> {
    // Flatten: each measurement item becomes a separate record
    const transformedMeasurements = measurements.flatMap((measurement) =>
      measurement.measurements.map((item) => ({
        siteId: measurement.siteId,
        cicSiteId: measurement.cicSiteId,
        deviceSn: measurement.deviceSn,
        pushTime: measurement.pushAt,
        observedAt: item.observedAt,
        measurement: {
          type: item.metricType,
          dataType: item.dataType,
          value: this.coerceMeasurementValue(item.value, item.dataType),
          unit: item.unit,
        },
      })),
    );

    await this.lockKeyMeasurementsService.createBatch(transformedMeasurements as any);
  }

  /**
   * Transform and process Scaffold Coupler measurements
   */
  private async processScaffoldCouplerMeasurements(
    measurements: PushMeasurementDto[],
  ): Promise<void> {
    // Flatten: each measurement item becomes a separate record
    const transformedMeasurements = measurements.flatMap((measurement) =>
      measurement.measurements.map((item) => ({
        siteId: measurement.siteId,
        cicSiteId: measurement.cicSiteId,
        deviceSn: measurement.deviceSn,
        pushTime: measurement.pushAt,
        observedAt: item.observedAt,
        measurement: {
          type: item.metricType,
          dataType: item.dataType,
          value: this.coerceMeasurementValue(item.value, item.dataType),
          unit: item.unit,
        },
      })),
    );

    await this.scaffoldCouplerMeasurementsService.createBatch(transformedMeasurements as any);
  }

  private async updateLatestFromUnifiedPayload(measurements: PushMeasurementDto[]): Promise<void> {
    const latestPayloads: LatestMeasurementPayload[] = measurements.flatMap((measurement) =>
      measurement.measurements.map((item) => ({
        siteId: measurement.siteId ?? '',
        cicSiteId: measurement.cicSiteId,
        deviceSn: measurement.deviceSn,
        category4S: measurement.category4S,
        pushTime: new Date(measurement.pushAt),
        observedAt: item.observedAt ? new Date(item.observedAt) : null,
        measurementType: item.metricType,
        dataType: item.dataType,
        value: this.coerceMeasurementValue(item.value, item.dataType),
        unit: item.unit,
        metadata: undefined,
      })),
    );

    await this.latestMeasurementsService.upsertLatestBatch(latestPayloads);
  }
}
