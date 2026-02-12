import { Injectable, Logger, Inject, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SpVendorService } from './sp-vendor.service';
import { SitesService } from 'src/modules/sites/sites.service';
import { IMessageBroker } from 'src/common/interfaces/message-broker.interface';
import { QUEUE_MESSAGE_PATTERNS } from 'src/common/constants/message-patterns.constant';
import {
  CATEGORY_4S_IOT_DEVICE,
  CATEGORY_4S_SOFTWARE,
  Category4SIotDeviceType,
  Category4SType,
} from 'src/common/constants/category4s.constant';
import {
  SpVendorMeasurementsResponseDataDto,
  SpVendorMeasurementDto,
  SpVendorMeasurementFieldDto,
} from './dto/sp-vendor-measurement.dto';
import { SpVendorAlertDto } from './dto/sp-vendor-alert.dto';
import { SpVendorDevicesResponseDataDto } from './dto/sp-vendor-device.dto';
import { SpVendorSoftwareResponseDataDto } from './dto/sp-vendor-software.dto';
import { Category4SSoftwareType } from 'src/common/constants/category4s.constant';
import {
  SP_PULL_SYNC_KEYS,
  getDevicesSyncKey,
  getSoftwareSyncKey,
} from './constants/sp-vendor-sync-keys.constant';

const DEFAULT_SYNC_WINDOW_MINUTES = 5;

/**
 * Service for pulling measurements from SP Vendor API
 * Groups measurements by category4S and routes to appropriate insert workers
 */
const SP_PULL_USE_MOCK_ENV = 'SP_PULL_USE_MOCK';

@Injectable()
export class SpVendorPullService {
  private readonly logger = new Logger(SpVendorPullService.name);
  private readonly pageSize: number;
  private readonly pullUseMock: boolean;

  constructor(
    private readonly sitesService: SitesService,
    @Inject('MESSAGE_BROKER')
    private readonly messageBroker: IMessageBroker,
    private readonly configService: ConfigService,
  ) {
    this.pageSize = this.configService.get<number>('SP_PULL_PAGE_SIZE', 200);
    this.pullUseMock =
      this.configService.get<string>(SP_PULL_USE_MOCK_ENV, 'false').toLowerCase() === 'true';
  }

  /**
   * Handle pull measurements from vendor API
   * Fetches measurements from SP vendor and groups by category4S
   */
  async handlePullMeasurements(siteId: string): Promise<void> {
    try {
      this.logger.log(`[SERVICE] Pulling measurements for siteId: ${siteId}`);

      const siteVendorConfig = await this.sitesService.getVendorKeysBySite(siteId);
      if (!siteVendorConfig) {
        throw new InternalServerErrorException(`Site with siteId '${siteId}' keys not found`);
      }

      const lastSynced = await this.sitesService.getLastSyncedAtForType(
        siteId,
        SP_PULL_SYNC_KEYS.MEASUREMENTS,
      );
      const fallbackStart = new Date(
        new Date().setMinutes(new Date().getMinutes() - DEFAULT_SYNC_WINDOW_MINUTES),
      );
      const startTime = (lastSynced ?? fallbackStart).toISOString();
      const endTime = new Date().toISOString();

      const spVendor = new SpVendorService({
        baseUrl: siteVendorConfig.baseUrl,
        oauth2Url: siteVendorConfig.oauth2Url,
        clientId: siteVendorConfig.clientId,
        clientSecret: siteVendorConfig.clientSecret,
        siteId: siteId,
      });

      const { data } = await spVendor.getMeasurements(
        {
          siteId: siteId,
          pageNum: 1,
          pageSize: this.pageSize,
          startTime,
          endTime,
        },
        { test: this.pullUseMock },
      );
      this.groupAndPublishMeasurements(data, siteId);

      let pageNum = data.pageNum + 1;
      while (pageNum <= Math.ceil(data.totalCount / data.pageSize)) {
        const { data: nextPageData } = await spVendor.getMeasurements(
          {
            siteId: siteId,
            pageNum: pageNum,
            pageSize: this.pageSize,
            startTime,
            endTime,
          },
          { test: this.pullUseMock },
        );
        pageNum++;
        this.groupAndPublishMeasurements(nextPageData, siteId);
      }

      await this.sitesService.updateLastSyncedAtForType(
        siteId,
        SP_PULL_SYNC_KEYS.MEASUREMENTS,
        new Date(),
      );
      this.logger.log(
        `[SERVICE] Synced ${pageNum - 1} pages of measurements for siteId: ${siteId} from ${startTime} to ${endTime}`,
      );
    } catch (error) {
      this.logger.error(`Failed to pull measurements: ${error.message}`);
      throw error;
    }
  }

  /**
   * Handle pull alerts from vendor API
   * Fetches alerts from SP vendor and groups by category4S
   */
  async handlePullAlerts(siteId: string): Promise<void> {
    try {
      this.logger.log(`[SERVICE] Pulling alerts for siteId: ${siteId}`);

      const siteVendorConfig = await this.sitesService.getVendorKeysBySite(siteId);
      if (!siteVendorConfig) {
        throw new InternalServerErrorException(`Site with siteId '${siteId}' keys not found`);
      }

      const lastSynced = await this.sitesService.getLastSyncedAtForType(
        siteId,
        SP_PULL_SYNC_KEYS.ALERTS,
      );
      const fallbackStart = new Date(
        new Date().setMinutes(new Date().getMinutes() - DEFAULT_SYNC_WINDOW_MINUTES),
      );
      const startTime = (lastSynced ?? fallbackStart).toISOString();
      const endTime = new Date().toISOString();

      const spVendor = new SpVendorService({
        baseUrl: siteVendorConfig.baseUrl,
        oauth2Url: siteVendorConfig.oauth2Url,
        clientId: siteVendorConfig.clientId,
        clientSecret: siteVendorConfig.clientSecret,
        siteId: siteId,
      });

      const { data } = await spVendor.getAlerts(
        {
          siteId: siteId,
          pageNum: 1,
          pageSize: this.pageSize,
          startTime,
          endTime,
        },
        { test: this.pullUseMock },
      );
      this.groupAndPublishAlerts(data.list, siteId);

      let pageNum = 2;
      while (data.list.length === this.pageSize) {
        const { data: nextPageData } = await spVendor.getAlerts(
          {
            siteId: siteId,
            pageNum: pageNum,
            pageSize: this.pageSize,
            startTime,
            endTime,
          },
          { test: this.pullUseMock },
        );
        if (nextPageData.list.length === 0) {
          break;
        }
        this.groupAndPublishAlerts(nextPageData.list, siteId);
        pageNum++;
      }

      await this.sitesService.updateLastSyncedAtForType(
        siteId,
        SP_PULL_SYNC_KEYS.ALERTS,
        new Date(),
      );
      this.logger.log(
        `[SERVICE] Synced ${pageNum - 1} pages of alerts for siteId: ${siteId} from ${startTime} to ${endTime}`,
      );
    } catch (error) {
      this.logger.error(`Failed to pull alerts: ${error.message}`);
      throw error;
    }
  }

  /**
   * Group measurements by category4S and publish to appropriate queues
   */
  private groupAndPublishMeasurements(
    data: SpVendorMeasurementsResponseDataDto,
    siteId: string,
  ): void {
    const measurementsByCategory = new Map<string, SpVendorMeasurementDto[]>();

    data.list.forEach((measurement) => {
      const category = measurement.category4S;
      if (!measurementsByCategory.has(category)) {
        measurementsByCategory.set(category, []);
      }
      measurementsByCategory.get(category)!.push(measurement);
    });

    measurementsByCategory.forEach((measurements, category) => {
      const queuePattern = this.getQueuePatternForCategory(category as Category4SIotDeviceType);

      if (!queuePattern) {
        this.logger.warn(
          `No queue pattern found for category4S: ${category}, skipping ${measurements.length} measurements`,
        );
        return;
      }

      this.addMeasurementTask(
        measurements,
        category as Category4SIotDeviceType,
        queuePattern,
        siteId,
      );
    });
  }

  /**
   * Group alerts by category4S and publish to appropriate queues
   */
  private groupAndPublishAlerts(alerts: SpVendorAlertDto[], siteId: string): void {
    const alertsByCategory = new Map<string, SpVendorAlertDto[]>();

    alerts.forEach((alert) => {
      const category = alert.category4S;
      if (!alertsByCategory.has(category)) {
        alertsByCategory.set(category, []);
      }
      alertsByCategory.get(category)!.push(alert);
    });

    alertsByCategory.forEach((categoryAlerts, category) => {
      const queuePattern = this.getQueuePatternForCategoryAlert(category as Category4SType);

      if (!queuePattern) {
        this.logger.warn(
          `No queue pattern found for category4S: ${category}, skipping ${categoryAlerts.length} alerts`,
        );
        return;
      }

      this.addAlertTask(categoryAlerts, category as Category4SType, queuePattern, siteId);
    });
  }

  /**
   * Publish measurements to message queue for a specific category
   */
  private addMeasurementTask(
    measurements: SpVendorMeasurementDto[],
    category4S: Category4SIotDeviceType,
    queuePattern: string,
    siteId: string,
  ): void {
    const transformedMeasurements = this.transformMeasurements(measurements);
    if (transformedMeasurements.length === 0) {
      this.logger.log(
        `[SERVICE] No measurements to publish for category ${category4S} and siteId: ${siteId}`,
      );
      return;
    }

    this.messageBroker.publish(queuePattern, {
      type: 'measurement',
      data: transformedMeasurements,
      siteId: siteId,
    });

    this.publishUpdateDeviceLatestMeasurements(measurements, siteId, category4S);

    this.logger.log(
      `[SERVICE] Published ${transformedMeasurements.length} measurements to ${queuePattern} for siteId: ${siteId}`,
    );
  }

  /**
   * Publish alerts to message queue for a specific category
   */
  private addAlertTask(
    alerts: SpVendorAlertDto[],
    category4S: Category4SType,
    queuePattern: string,
    siteId: string,
  ): void {
    const transformedAlerts = this.transformAlerts(alerts);

    if (transformedAlerts.length === 0) {
      this.logger.log(
        `[SERVICE] No alerts to publish for category ${category4S} and siteId: ${siteId}`,
      );
      return;
    }

    this.messageBroker.publish(queuePattern, {
      type: 'alert',
      data: transformedAlerts,
      siteId: siteId,
    });

    this.logger.log(
      `[SERVICE] Published ${transformedAlerts.length} alerts to ${queuePattern} for siteId: ${siteId}`,
    );
  }

  private publishUpdateDeviceLatestMeasurements(
    measurements: SpVendorMeasurementDto[],
    siteId: string,
    category4S: Category4SIotDeviceType,
  ): void {
    const transformedMeasurements = this.transformMeasurements(measurements).map((item) => ({
      category4S,
      ...item,
    }));
    this.messageBroker.publish(QUEUE_MESSAGE_PATTERNS.UPDATE_DEVICE_LATEST_MEASUREMENTS, {
      type: 'update_device_latest_measurements',
      data: transformedMeasurements,
      siteId: siteId,
    });
  }

  /**
   * Transform measurements to the format expected by the insert workers
   */
  private transformMeasurements(measurements: SpVendorMeasurementDto[]): any[] {
    return measurements.flatMap((measurement) => {
      const allMeasurements: (SpVendorMeasurementFieldDto & {
        isAdditionalMeasurement?: boolean;
      })[] = [
          ...measurement.measurements,
          ...(measurement.additionalMeasurements?.map((it) => ({
            ...it,
            isAdditionalMeasurement: true,
          })) || []),
        ];

      return allMeasurements.map((field) => ({
        siteId: measurement.siteId,
        cicSiteId: measurement.cicSiteId,
        deviceSn: measurement.deviceSn,
        pushTime: measurement.pushAt,
        observedAt: field.observedAt,
        isAdditionalMeasurement: field.isAdditionalMeasurement || false,
        measurement: {
          type: field.metricType,
          dataType: field.dataType,
          value:
            typeof field.value === 'object' ? JSON.stringify(field.value) : String(field.value),
          unit: field.unit || '',
        },
        metadata: measurement.additionalProperties
          ? {
            coordinateSystem: measurement.additionalProperties.coordinateSystem,
            zoneId: measurement.additionalProperties.zoneId,
            imageUrl: measurement.additionalProperties.imageUrl,
          }
          : undefined,
      }));
    });
  }

  /**
   * Transform alerts to the format expected by the insert workers
   */
  private transformAlerts(alerts: SpVendorAlertDto[]): any[] {
    return alerts.map((alert) => {
      if (alert.category4S === CATEGORY_4S_SOFTWARE.E_PERMIT) {
        return alert.toEPermitAlert();
      }
      if (alert.category4S === CATEGORY_4S_IOT_DEVICE.SMART_MONITORING_DEVICE) {
        return alert.toSmartMonitoringAlert();
      }

      if (alert.category4S === CATEGORY_4S_IOT_DEVICE.CONFINED_SPACE) {
        return alert.toConfinedSpaceAlert();
      }

      return alert.toCMPAlert();
    });
  }

  /**
   * Get queue pattern for category4S type
   */
  private getQueuePatternForCategory(category4S: Category4SIotDeviceType): string | null {
    const patternMap: Record<Category4SIotDeviceType, string> = {
      [CATEGORY_4S_IOT_DEVICE.AI_MONITORING]: QUEUE_MESSAGE_PATTERNS.AI_MONITORING_MEASUREMENT,
      [CATEGORY_4S_IOT_DEVICE.SMART_MONITORING_DEVICE]:
        QUEUE_MESSAGE_PATTERNS.SMART_MONITORING_DEVICE_MEASUREMENT,
      [CATEGORY_4S_IOT_DEVICE.TOWER_CRANE]: QUEUE_MESSAGE_PATTERNS.TOWER_CRANE_MEASUREMENT,
      [CATEGORY_4S_IOT_DEVICE.CONFINED_SPACE]: QUEUE_MESSAGE_PATTERNS.CONFINED_SPACE_MEASUREMENT,
      [CATEGORY_4S_IOT_DEVICE.LOCK_KEY]: QUEUE_MESSAGE_PATTERNS.LOCK_KEY_MEASUREMENT,
      [CATEGORY_4S_IOT_DEVICE.SCAFFOLD_COUPLER]:
        QUEUE_MESSAGE_PATTERNS.SCAFFOLD_COUPLER_MEASUREMENT,
      [CATEGORY_4S_IOT_DEVICE.MOBILE_PLANT_OPERATION]:
        QUEUE_MESSAGE_PATTERNS.MOBILE_PLANT_OPERATION_MEASUREMENT,
      [CATEGORY_4S_IOT_DEVICE.MEWP]: null,
      [CATEGORY_4S_IOT_DEVICE.OTHERS]: null,
    };

    return patternMap[category4S];
  }

  /**
   * Get queue pattern for category4S type for alerts
   * Handles both IoT device and software categories
   */
  private getQueuePatternForCategoryAlert(category4S: Category4SType): string | null {
    const patternMap: Partial<Record<Category4SType, string | null>> = {
      // IoT Device Categories
      [CATEGORY_4S_IOT_DEVICE.AI_MONITORING]: QUEUE_MESSAGE_PATTERNS.AI_MONITORING_ALERT,
      [CATEGORY_4S_IOT_DEVICE.SMART_MONITORING_DEVICE]:
        QUEUE_MESSAGE_PATTERNS.SMART_MONITORING_DEVICE_ALERT,
      [CATEGORY_4S_IOT_DEVICE.TOWER_CRANE]: QUEUE_MESSAGE_PATTERNS.TOWER_CRANE_ALERT,
      [CATEGORY_4S_IOT_DEVICE.CONFINED_SPACE]: QUEUE_MESSAGE_PATTERNS.CONFINED_SPACE_ALERT,
      [CATEGORY_4S_IOT_DEVICE.LOCK_KEY]: QUEUE_MESSAGE_PATTERNS.LOCK_KEY_ALERT,
      [CATEGORY_4S_IOT_DEVICE.SCAFFOLD_COUPLER]: QUEUE_MESSAGE_PATTERNS.SCAFFOLD_COUPLER_ALERT,
      [CATEGORY_4S_IOT_DEVICE.MOBILE_PLANT_OPERATION]:
        QUEUE_MESSAGE_PATTERNS.MOBILE_PLANT_OPERATION_ALERT,
      [CATEGORY_4S_IOT_DEVICE.MEWP]: QUEUE_MESSAGE_PATTERNS.MEWP_ALERT,
      [CATEGORY_4S_IOT_DEVICE.OTHERS]: null,
      // Software Categories
      [CATEGORY_4S_SOFTWARE.E_PERMIT]: QUEUE_MESSAGE_PATTERNS.E_PERMIT_ALERT,
      [CATEGORY_4S_SOFTWARE.DIGITALISED_TRACKING_SYSTEM]:
        QUEUE_MESSAGE_PATTERNS.DIGITALISED_TRACKING_SYSTEM_ALERT,
      [CATEGORY_4S_SOFTWARE.VR_TRAINING]: null,
    };

    return patternMap[category4S] ?? null;
  }

  /**
   * Handle pull devices from vendor API
   * Centralized method that accepts a processFn callback to transform and publish devices
   * @param siteId Site ID to pull devices for
   * @param category4S Category 4S type code
   * @param processFn Callback function to process each page of devices data
   */
  async handlePullDevices(
    siteId: string,
    category4S: string,
    processFn: (data: SpVendorDevicesResponseDataDto, siteId: string) => void,
  ): Promise<void> {
    try {
      this.logger.log(`[SERVICE] Pulling devices for siteId: ${siteId} category4S: ${category4S}`);

      const siteVendorConfig = await this.sitesService.getVendorKeysBySite(siteId);
      if (!siteVendorConfig) {
        throw new InternalServerErrorException(`Site with siteId '${siteId}' keys not found`);
      }

      const syncKey = getDevicesSyncKey(category4S);
      const lastSynced = await this.sitesService.getLastSyncedAtForType(siteId, syncKey);
      const fallbackStart = new Date(
        new Date().setMinutes(new Date().getMinutes() - DEFAULT_SYNC_WINDOW_MINUTES),
      );
      const startTime = (lastSynced ?? fallbackStart).toISOString();
      const endTime = new Date().toISOString();

      const spVendor = new SpVendorService({
        baseUrl: siteVendorConfig.baseUrl,
        oauth2Url: siteVendorConfig.oauth2Url,
        clientId: siteVendorConfig.clientId,
        clientSecret: siteVendorConfig.clientSecret,
        siteId: siteId,
      });

      const { data } = await spVendor.getDevices({
        siteId: siteId,
        category4S: category4S,
        pageNum: 1,
        pageSize: this.pageSize,
        startTime,
        endTime,
      });

      // Process if there are devices to insert
      if (data.list.length > 0) {
        processFn(data, siteId);
      }

      let pageNum = data.pageNum + 1;
      while (pageNum <= Math.ceil(data.totalCount / data.pageSize)) {
        const { data: nextPageData } = await spVendor.getDevices({
          siteId: siteId,
          category4S: category4S,
          pageNum: pageNum,
          pageSize: this.pageSize,
          startTime,
          endTime,
        });
        pageNum++;
        processFn(nextPageData, siteId);
      }

      await this.sitesService.updateLastSyncedAtForType(siteId, syncKey, new Date());
      this.logger.log(
        `[SERVICE] Synced ${pageNum - 1} pages of devices for siteId: ${siteId} category4S: ${category4S} from ${startTime} to ${endTime}`,
      );
    } catch (error) {
      this.logger.error(
        `Failed to pull devices for siteId: ${siteId} category4S: ${category4S}: ${error.message}`,
      );
      throw error;
    }
  }

  /**
   * Handle pull software data from vendor API
   * Centralized method that accepts a processFn callback to transform and publish software data
   * @param siteId Site ID to pull software data for
   * @param category4S Category 4S software type code
   * @param processFn Callback function to process each page of software data
   */
  async handlePullSoftwareData(
    siteId: string,
    category4S: Category4SSoftwareType,
    processFn: (data: SpVendorSoftwareResponseDataDto, siteId: string) => void,
  ): Promise<void> {
    try {
      this.logger.log(
        `[SERVICE] Pulling software data for siteId: ${siteId} category4S: ${category4S}`,
      );

      const siteVendorConfig = await this.sitesService.getVendorKeysBySite(siteId);
      if (!siteVendorConfig) {
        throw new InternalServerErrorException(`Site with siteId '${siteId}' keys not found`);
      }

      const syncKey = getSoftwareSyncKey(category4S);
      const lastSynced = await this.sitesService.getLastSyncedAtForType(siteId, syncKey);
      const fallbackStart = new Date(
        new Date().setMinutes(new Date().getMinutes() - DEFAULT_SYNC_WINDOW_MINUTES),
      );
      const startTime = (lastSynced ?? fallbackStart).toISOString();
      const endTime = new Date().toISOString();

      const spVendor = new SpVendorService({
        baseUrl: siteVendorConfig.baseUrl,
        oauth2Url: siteVendorConfig.oauth2Url,
        clientId: siteVendorConfig.clientId,
        clientSecret: siteVendorConfig.clientSecret,
        siteId: siteId,
      });

      const { data } = await spVendor.getSoftwareData({
        category4S: category4S,
        siteId: siteId,
        pageNum: 1,
        pageSize: this.pageSize,
        startTime,
        endTime,
      });

      // Process if there are software data to insert
      if (data.list.length > 0) {
        processFn(data, siteId);
      }

      let pageNum = data.pageNum + 1;
      while (pageNum <= Math.ceil(data.totalCount / data.pageSize)) {
        const { data: nextPageData } = await spVendor.getSoftwareData({
          category4S: category4S,
          siteId: siteId,
          pageNum: pageNum,
          pageSize: this.pageSize,
          startTime,
          endTime,
        });
        pageNum++;
        processFn(nextPageData, siteId);
      }

      await this.sitesService.updateLastSyncedAtForType(siteId, syncKey, new Date());
      this.logger.log(
        `[SERVICE] Synced ${pageNum - 1} pages of software data for siteId: ${siteId} category4S: ${category4S} from ${startTime} to ${endTime}`,
      );
    } catch (error) {
      this.logger.error(
        `Failed to pull software data for siteId: ${siteId} category4S: ${category4S}: ${error.message}`,
      );
      throw error;
    }
  }
}
