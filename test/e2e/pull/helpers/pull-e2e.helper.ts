import { Test, TestingModule } from '@nestjs/testing';
import { getConnectionToken } from '@nestjs/sequelize';
import { Sequelize } from 'sequelize';
import { QueryTypes } from 'sequelize';
import { RmqContext } from '@nestjs/microservices';
import { INestApplication } from '@nestjs/common';
import { AppModule } from '../../../../src/app.module';
import { SitesService } from '../../../../src/modules/sites/sites.service';
import { IMessageBroker } from '../../../../src/common/interfaces/message-broker.interface';
import { QUEUE_MESSAGE_PATTERNS } from '../../../../src/common/constants/message-patterns.constant';
import { getTableName } from '../../../../src/database/database.utils';
import {
  CATEGORY_4S_IOT_DEVICE,
  CATEGORY_4S_SOFTWARE,
} from '../../../../src/common/constants/category4s.constant';

export const E2E_PULL_PREFIX = 'e2e-test';
export const E2E_PULL_SITE_ID = 'XPC';
export const E2E_PULL_CIC_SITE_ID = 1;

export interface MockVendorConfig {
  siteId: string;
  baseUrl: string;
  oauth2Url: string;
  clientId: string;
  clientSecret: string;
}

export const MOCK_VENDOR_CONFIG: MockVendorConfig = {
  siteId: E2E_PULL_SITE_ID,
  baseUrl: 'https://sp-vendor-e2e.example.com',
  oauth2Url: 'https://sp-vendor-e2e.example.com/oauth2',
  clientId: 'e2e-client-id',
  clientSecret: 'e2e-client-secret',
};

export interface PublishCall {
  pattern: string;
  payload: unknown;
}

export function createMockBroker(publishCalls: PublishCall[]): IMessageBroker {
  return {
    publish: jest.fn().mockImplementation(async (pattern: string, data: unknown) => {
      publishCalls.push({ pattern, payload: data });
    }),
    subscribe: jest.fn().mockResolvedValue(undefined),
  };
}

export function createMockRmqContext(): { context: RmqContext; ack: jest.Mock } {
  const ack = jest.fn();
  const context = {
    getChannelRef: () => ({ ack }),
    getMessage: () => ({}),
  } as unknown as RmqContext;
  return { context, ack };
}

export function createMockSitesService(validSiteId: string = E2E_PULL_SITE_ID): SitesService {
  const getVendorKeysBySite = jest.fn().mockImplementation(async (siteId?: string) => {
    if (siteId === validSiteId) {
      return {
        siteId: MOCK_VENDOR_CONFIG.siteId,
        baseUrl: MOCK_VENDOR_CONFIG.baseUrl,
        oauth2Url: MOCK_VENDOR_CONFIG.oauth2Url,
        clientId: MOCK_VENDOR_CONFIG.clientId,
        clientSecret: MOCK_VENDOR_CONFIG.clientSecret,
      };
    }
    return null;
  });
  const getLastSyncedAtForType = jest.fn().mockResolvedValue(null);
  const updateLastSyncedAtForType = jest.fn().mockResolvedValue(undefined);
  const batchResolveSiteIds = jest.fn().mockImplementation(
    async (requests: Array<{ siteId?: string; cicSiteId?: number }>) => {
      return requests.map((r) => ({
        id: 'e2e-company-id',
        siteId: r.siteId ?? E2E_PULL_SITE_ID,
        cicSiteId: r.cicSiteId ?? E2E_PULL_CIC_SITE_ID,
      }));
    },
  );
  const validateSiteIds = jest.fn().mockResolvedValue(undefined);
  const validateCicSiteIds = jest.fn().mockResolvedValue(undefined);
  const findByCicSiteId = jest.fn().mockResolvedValue({
    id: 'e2e-company-id',
    siteId: E2E_PULL_SITE_ID,
    cicSiteId: E2E_PULL_CIC_SITE_ID,
  });
  return {
    getVendorKeysBySite,
    getLastSyncedAtForType,
    updateLastSyncedAtForType,
    batchResolveSiteIds,
    validateSiteIds,
    validateCicSiteIds,
    findByCicSiteId,
  } as unknown as SitesService;
}

export interface CreatePullE2eModuleOptions {
  validSiteId?: string;
  mockBrokerPublishCalls?: PublishCall[];
}

export async function createPullE2eModule(
  options: CreatePullE2eModuleOptions = {},
): Promise<{ module: TestingModule; publishCalls: PublishCall[] }> {
  const publishCalls: PublishCall[] = options.mockBrokerPublishCalls ?? [];
  const mockBroker = createMockBroker(publishCalls);
  const mockSitesService = createMockSitesService(options.validSiteId);

  const module = await Test.createTestingModule({
    imports: [AppModule],
  })
    .overrideProvider('MESSAGE_BROKER')
    .useValue(mockBroker)
    .overrideProvider(SitesService)
    .useValue(mockSitesService)
    .compile();

  return { module, publishCalls };
}

export async function createPullE2eApp(
  options: CreatePullE2eModuleOptions = {},
): Promise<{ app: INestApplication; publishCalls: PublishCall[] }> {
  const { module, publishCalls } = await createPullE2eModule(options);
  const app = module.createNestApplication();
  await app.init();
  return { app, publishCalls };
}

/**
 * Count device rows by deviceSn prefix. Use tableBaseName for category-specific tables
 * (e.g. 'mewp_devices' for MEWP, 'unified_devices' for unified view).
 */
export async function countDevicesByPrefix(
  app: INestApplication,
  deviceSnPrefix: string,
  tableBaseName: string = 'unified_devices',
): Promise<number> {
  const sequelize = app.get<Sequelize>(getConnectionToken());
  const tableName = getTableName(tableBaseName);
  const rows = await sequelize.query<{ count: string }>(
    `SELECT COUNT(*) as count FROM \`${tableName}\` WHERE deviceSn LIKE ?`,
    { replacements: [`${deviceSnPrefix}%`], type: QueryTypes.SELECT },
  );
  const first = Array.isArray(rows) ? rows[0] : undefined;
  return Number(first?.count ?? 0);
}

/**
 * Count software rows by epermitId prefix in e_permits table.
 */
export async function countEPermitsByPrefix(
  app: INestApplication,
  epermitIdPrefix: string,
): Promise<number> {
  const sequelize = app.get<Sequelize>(getConnectionToken());
  const tableName = getTableName('e_permits');
  const rows = await sequelize.query<{ count: string }>(
    `SELECT COUNT(*) as count FROM \`${tableName}\` WHERE epermitId LIKE ?`,
    { replacements: [`${epermitIdPrefix}%`], type: QueryTypes.SELECT },
  );
  const first = Array.isArray(rows) ? rows[0] : undefined;
  return Number(first?.count ?? 0);
}

/**
 * Count measurement rows by deviceSn prefix in smart_monitoring_device_measurements table.
 */
export async function countSmartMonitoringMeasurementsByDeviceSnPrefix(
  app: INestApplication,
  deviceSnPrefix: string,
): Promise<number> {
  return countRowsByDeviceSnPrefix(app, 'smart_monitoring_device_measurements', deviceSnPrefix);
}

/**
 * Count alert rows by deviceSn prefix in smart_monitoring_device_alerts table.
 */
export async function countSmartMonitoringAlertsByDeviceSnPrefix(
  app: INestApplication,
  deviceSnPrefix: string,
): Promise<number> {
  return countRowsByDeviceSnPrefix(app, 'smart_monitoring_device_alerts', deviceSnPrefix);
}

/**
 * Count rows by deviceSn prefix in any table that has deviceSn column (measurements/alerts).
 */
export async function countRowsByDeviceSnPrefix(
  app: INestApplication,
  tableBaseName: string,
  deviceSnPrefix: string,
): Promise<number> {
  const sequelize = app.get<Sequelize>(getConnectionToken());
  const tableName = getTableName(tableBaseName);
  const rows = await sequelize.query<{ count: string }>(
    `SELECT COUNT(*) as count FROM \`${tableName}\` WHERE deviceSn LIKE ?`,
    { replacements: [`${deviceSnPrefix}%`], type: QueryTypes.SELECT },
  );
  const first = Array.isArray(rows) ? rows[0] : undefined;
  return Number(first?.count ?? 0);
}

/** Measurement table base name per category4S. */
export const MEASUREMENT_CATEGORY_TABLE: Record<string, string> = {
  [CATEGORY_4S_IOT_DEVICE.SMART_MONITORING_DEVICE]: 'smart_monitoring_device_measurements',
  [CATEGORY_4S_IOT_DEVICE.AI_MONITORING]: 'ai_monitoring_measurements',
  [CATEGORY_4S_IOT_DEVICE.TOWER_CRANE]: 'tower_crane_measurements',
  [CATEGORY_4S_IOT_DEVICE.MOBILE_PLANT_OPERATION]: 'mobile_plant_measurements',
  [CATEGORY_4S_IOT_DEVICE.CONFINED_SPACE]: 'confined_space_measurements',
  [CATEGORY_4S_IOT_DEVICE.LOCK_KEY]: 'lock_key_measurements',
  [CATEGORY_4S_IOT_DEVICE.SCAFFOLD_COUPLER]: 'scaffold_coupler_measurements',
};

/** Alert table base name per category4S (device and software). */
export const ALERT_CATEGORY_TABLE: Record<string, string> = {
  [CATEGORY_4S_IOT_DEVICE.AI_MONITORING]: 'ai_monitoring_device_alerts',
  [CATEGORY_4S_IOT_DEVICE.SMART_MONITORING_DEVICE]: 'smart_monitoring_device_alerts',
  [CATEGORY_4S_IOT_DEVICE.TOWER_CRANE]: 'tower_crane_alerts',
  [CATEGORY_4S_IOT_DEVICE.CONFINED_SPACE]: 'confined_space_alerts',
  [CATEGORY_4S_IOT_DEVICE.LOCK_KEY]: 'lock_key_alerts',
  [CATEGORY_4S_IOT_DEVICE.SCAFFOLD_COUPLER]: 'scaffold_coupler_alerts',
  [CATEGORY_4S_IOT_DEVICE.MOBILE_PLANT_OPERATION]: 'mobile_plant_alerts',
  [CATEGORY_4S_IOT_DEVICE.MEWP]: 'mewp_alerts',
};

/** Measurement queue pattern per category4S (for getMeasurementPayloadsByPattern). */
export const MEASUREMENT_PATTERN_BY_CATEGORY: Record<string, string> = {
  [CATEGORY_4S_IOT_DEVICE.SMART_MONITORING_DEVICE]: QUEUE_MESSAGE_PATTERNS.SMART_MONITORING_DEVICE_MEASUREMENT,
  [CATEGORY_4S_IOT_DEVICE.AI_MONITORING]: QUEUE_MESSAGE_PATTERNS.AI_MONITORING_MEASUREMENT,
  [CATEGORY_4S_IOT_DEVICE.TOWER_CRANE]: QUEUE_MESSAGE_PATTERNS.TOWER_CRANE_MEASUREMENT,
  [CATEGORY_4S_IOT_DEVICE.MOBILE_PLANT_OPERATION]: QUEUE_MESSAGE_PATTERNS.MOBILE_PLANT_OPERATION_MEASUREMENT,
  [CATEGORY_4S_IOT_DEVICE.CONFINED_SPACE]: QUEUE_MESSAGE_PATTERNS.CONFINED_SPACE_MEASUREMENT,
  [CATEGORY_4S_IOT_DEVICE.LOCK_KEY]: QUEUE_MESSAGE_PATTERNS.LOCK_KEY_MEASUREMENT,
  [CATEGORY_4S_IOT_DEVICE.SCAFFOLD_COUPLER]: QUEUE_MESSAGE_PATTERNS.SCAFFOLD_COUPLER_MEASUREMENT,
};

/** Alert queue pattern per category4S (for getAlertPayloadsByPattern). */
export const ALERT_PATTERN_BY_CATEGORY: Record<string, string> = {
  [CATEGORY_4S_IOT_DEVICE.AI_MONITORING]: QUEUE_MESSAGE_PATTERNS.AI_MONITORING_ALERT,
  [CATEGORY_4S_IOT_DEVICE.SMART_MONITORING_DEVICE]: QUEUE_MESSAGE_PATTERNS.SMART_MONITORING_DEVICE_ALERT,
  [CATEGORY_4S_IOT_DEVICE.TOWER_CRANE]: QUEUE_MESSAGE_PATTERNS.TOWER_CRANE_ALERT,
  [CATEGORY_4S_IOT_DEVICE.CONFINED_SPACE]: QUEUE_MESSAGE_PATTERNS.CONFINED_SPACE_ALERT,
  [CATEGORY_4S_IOT_DEVICE.LOCK_KEY]: QUEUE_MESSAGE_PATTERNS.LOCK_KEY_ALERT,
  [CATEGORY_4S_IOT_DEVICE.SCAFFOLD_COUPLER]: QUEUE_MESSAGE_PATTERNS.SCAFFOLD_COUPLER_ALERT,
  [CATEGORY_4S_IOT_DEVICE.MOBILE_PLANT_OPERATION]: QUEUE_MESSAGE_PATTERNS.MOBILE_PLANT_OPERATION_ALERT,
  [CATEGORY_4S_IOT_DEVICE.MEWP]: QUEUE_MESSAGE_PATTERNS.MEWP_ALERT,
};

/** One smart-monitoring device payload for device preparation (measurements/alerts e2e). */
export function buildSmartMonitoringDeviceForPull(
  deviceSn: string = `${E2E_PULL_PREFIX}-measurement-device`,
): Record<string, unknown> {
  return {
    category4S: 'smart-monitoring-device',
    siteId: E2E_PULL_SITE_ID,
    cicSiteId: E2E_PULL_CIC_SITE_ID,
    pushAt: '2025-01-06T14:40:16+08:00',
    deviceProperties: { deviceSn, deviceName: 'e2e pull measurement device' },
    worker: { workerId: '30054722', workerName: 'tom', phone: '65460363' },
    additionalProperties: { remark: 'e2e pull' },
  };
}

/** IoT device categories that support measurements (pull). Excludes mewp, others. */
export const MEASUREMENT_CATEGORY_4S_PULL = [
  CATEGORY_4S_IOT_DEVICE.SMART_MONITORING_DEVICE,
  CATEGORY_4S_IOT_DEVICE.AI_MONITORING,
  CATEGORY_4S_IOT_DEVICE.TOWER_CRANE,
  CATEGORY_4S_IOT_DEVICE.MOBILE_PLANT_OPERATION,
  CATEGORY_4S_IOT_DEVICE.CONFINED_SPACE,
  CATEGORY_4S_IOT_DEVICE.LOCK_KEY,
  CATEGORY_4S_IOT_DEVICE.SCAFFOLD_COUPLER,
] as const;

/**
 * CIC SSSS API Framework Baseline v0.12 – Measurement metric types per category4S (Appendix D & F).
 * Used to assert pull flow accepts all correct metricTypes per category.
 */
export const CIC_DOC_METRIC_TYPES_BY_CATEGORY_PULL: Record<
  (typeof MEASUREMENT_CATEGORY_4S_PULL)[number],
  Array<{ metricType: string; dataType: string; value: string | number | boolean; unit: string }>
> = {
  [CATEGORY_4S_IOT_DEVICE.SMART_MONITORING_DEVICE]: [
    { metricType: 'heartRate', dataType: 'number', value: 72, unit: '/min' },
    { metricType: 'bodyTemperature', dataType: 'number', value: 37.5, unit: 'Cel' },
    { metricType: 'systolic', dataType: 'number', value: 120, unit: 'mm[Hg]' },
    { metricType: 'diastolic', dataType: 'number', value: 80, unit: 'mm[Hg]' },
    { metricType: 'battery', dataType: 'number', value: 85, unit: '%' },
    { metricType: 'signalStrength', dataType: 'number', value: 75, unit: '%' },
    { metricType: 'location', dataType: 'string', value: '137.4554,28.7887', unit: '{lat, long}' },
    { metricType: 'onlineStatus', dataType: 'string', value: 'true', unit: '' },
  ],
  [CATEGORY_4S_IOT_DEVICE.AI_MONITORING]: [
    { metricType: 'location', dataType: 'string', value: '137.4554,28.7887', unit: '{lat, long}' },
    { metricType: 'onlineStatus', dataType: 'string', value: 'true', unit: '' },
  ],
  [CATEGORY_4S_IOT_DEVICE.TOWER_CRANE]: [
    { metricType: 'location', dataType: 'string', value: '137.4554,28.7887', unit: '{lat, long}' },
    { metricType: 'onlineStatus', dataType: 'string', value: 'true', unit: '' },
  ],
  [CATEGORY_4S_IOT_DEVICE.MOBILE_PLANT_OPERATION]: [
    { metricType: 'location', dataType: 'string', value: '137.4554,28.7887', unit: '{lat, long}' },
    { metricType: 'onlineStatus', dataType: 'string', value: 'true', unit: '' },
    { metricType: 'workingStatus', dataType: 'string', value: 'true', unit: '' },
    { metricType: 'handbrakeStatus', dataType: 'string', value: 'true', unit: '' },
  ],
  [CATEGORY_4S_IOT_DEVICE.CONFINED_SPACE]: [
    { metricType: 'temperature', dataType: 'number', value: 22, unit: 'Cel' },
    { metricType: 'o2', dataType: 'number', value: 20.9, unit: '%VOL' },
    { metricType: 'pm10', dataType: 'number', value: 35, unit: 'μg/m³' },
    { metricType: 'pm25', dataType: 'number', value: 15, unit: 'μg/m³' },
    { metricType: 'humidity', dataType: 'number', value: 50, unit: '%RH' },
    { metricType: 'h2s', dataType: 'number', value: 0.5, unit: 'ppm' },
    { metricType: 'co', dataType: 'number', value: 0.2, unit: 'ppm' },
    { metricType: 'co2', dataType: 'number', value: 400, unit: 'ppm' },
    { metricType: 'ch4', dataType: 'number', value: 0.1, unit: '%VOL' },
    { metricType: 'lel', dataType: 'number', value: 5, unit: '%LEL' },
    { metricType: 'windSpeed', dataType: 'number', value: 2, unit: 'm/s' },
    { metricType: 'onlineStatus', dataType: 'string', value: 'true', unit: '' },
    { metricType: 'Illuminance', dataType: 'number', value: 300, unit: 'Lux' },
  ],
  [CATEGORY_4S_IOT_DEVICE.LOCK_KEY]: [
    { metricType: 'signalStrength', dataType: 'number', value: 85, unit: '%' },
    { metricType: 'battery', dataType: 'number', value: 75, unit: '%' },
    { metricType: 'lockEvent', dataType: 'string', value: 'locked', unit: '' },
    { metricType: 'onlineStatus', dataType: 'string', value: 'true', unit: '' },
  ],
  [CATEGORY_4S_IOT_DEVICE.SCAFFOLD_COUPLER]: [
    { metricType: 'location', dataType: 'string', value: '137.4554,28.7887', unit: '{lat, long}' },
    { metricType: 'battery', dataType: 'number', value: 85, unit: '%' },
    { metricType: 'onlineStatus', dataType: 'string', value: 'true', unit: '' },
  ],
};

/** Build one SP vendor measurement list item with all CIC doc metricTypes for a category. */
export function buildMockMeasurementListWithAllCicMetricTypes(
  category4S: (typeof MEASUREMENT_CATEGORY_4S_PULL)[number],
  deviceSn: string,
  pushAt = '2025-01-06T10:30:00+08:00',
): Record<string, unknown> {
  const items = CIC_DOC_METRIC_TYPES_BY_CATEGORY_PULL[category4S];
  const observedAtStr = String(pushAt);
  return {
    category4S,
    siteId: E2E_PULL_SITE_ID,
    cicSiteId: E2E_PULL_CIC_SITE_ID,
    deviceSn,
    pushAt,
    measurements: items.map((item) => ({
      metricType: item.metricType,
      dataType: item.dataType,
      value: item.value,
      unit: item.unit,
      observedAt: observedAtStr,
    })),
  };
}

/** Device payload per category4S for pull e2e (minimal valid shape per CIC). */
export function buildDevicePayloadByCategoryForPull(
  category4S: string,
  deviceSn: string,
  deviceName?: string,
): Record<string, unknown> {
  const base = {
    siteId: E2E_PULL_SITE_ID,
    cicSiteId: E2E_PULL_CIC_SITE_ID,
    pushAt: '2025-01-06T14:40:16+08:00',
    category4S,
  };
  const name = deviceName ?? `e2e pull ${category4S}`;
  switch (category4S) {
    case CATEGORY_4S_IOT_DEVICE.AI_MONITORING:
      return {
        ...base,
        deviceProperties: { deviceSn, deviceName: name },
        machineProperties: { machineType: '182', machineId: '139209320' },
        additionalProperties: { remark: 'e2e pull', streamUrl: 'https://xxxx.flv', locationDesc: 'e2e floor' },
      };
    case CATEGORY_4S_IOT_DEVICE.CONFINED_SPACE:
      return {
        ...base,
        deviceProperties: { deviceSn, deviceName: name, spaceName: 'space 1', locationType: 1 },
        additionalProperties: { remark: 'e2e pull', locationDesc: 'e2e floor', locationUrl: 'https://xxxx.jpeg', planX: '15', planY: '30' },
      };
    case CATEGORY_4S_IOT_DEVICE.LOCK_KEY:
      return {
        ...base,
        deviceProperties: { deviceSn, deviceName: name, lockType: 2, blnState: 1, locationType: 1 },
        additionalProperties: { remark: 'e2e pull', locationDesc: 'e2e floor', planX: '15', planY: '30', longitude: '114.17722', latitude: '22.31918' },
      };
    case CATEGORY_4S_IOT_DEVICE.SCAFFOLD_COUPLER:
      return {
        ...base,
        deviceProperties: {
          deviceSn,
          deviceName: name,
          expirationTime: '2025-01-06T14:40:16+08:00',
          deviceType: 1,
          direction: 'south',
        },
        additionalProperties: { remark: 'e2e pull', locationDesc: 'e2e floor' },
      };
    case CATEGORY_4S_IOT_DEVICE.SMART_MONITORING_DEVICE:
      return {
        ...base,
        deviceProperties: { deviceSn, deviceName: name },
        worker: { workerId: '30054722', workerName: 'tom', phone: '65460363' },
        additionalProperties: { remark: 'e2e pull' },
      };
    case CATEGORY_4S_IOT_DEVICE.TOWER_CRANE:
      return {
        ...base,
        deviceProperties: { deviceSn, deviceName: name },
        machineProperties: { machineType: '182', machineId: '139209320' },
        additionalProperties: { remark: 'e2e pull', streamUrl: 'https://xxxx.flv' },
      };
    case CATEGORY_4S_IOT_DEVICE.MOBILE_PLANT_OPERATION:
      return {
        ...base,
        deviceProperties: { deviceSn, deviceName: name },
        machineProperties: { machineType: '182', machineId: '139209320' },
        additionalProperties: { remark: 'e2e pull', streamUrl: 'https://xxxx.flv' },
      };
    case CATEGORY_4S_IOT_DEVICE.MEWP:
      return {
        ...base,
        deviceProperties: { deviceSn, deviceName: name },
        additionalProperties: { remark: 'e2e pull' },
      };
    case CATEGORY_4S_IOT_DEVICE.OTHERS:
      return { ...base, deviceProperties: { deviceSn, deviceName: name }, additionalProperties: { remark: 'e2e pull' } };
    default:
      return { ...base, deviceProperties: { deviceSn, deviceName: name }, additionalProperties: { remark: 'e2e pull' } };
  }
}

/** Build mock SP vendor device list for pull e2e (one or many devices for a category). */
export function buildMockDeviceListByCategory(
  category4S: string,
  count: number,
  deviceSnPrefix: string = E2E_PULL_PREFIX,
): Record<string, unknown>[] {
  return Array.from({ length: count }, (_, i) =>
    buildDevicePayloadByCategoryForPull(
      category4S,
      `${deviceSnPrefix}-${category4S.replace(/-/g, '_')}-${String(i + 1).padStart(2, '0')}`,
    ),
  );
}

/** Device category4S to device table base name for countDevicesByPrefix. */
export const DEVICE_CATEGORY_TABLE: Record<string, string> = {
  [CATEGORY_4S_IOT_DEVICE.MEWP]: 'mewp_devices',
  [CATEGORY_4S_IOT_DEVICE.TOWER_CRANE]: 'tower_crane_devices',
  [CATEGORY_4S_IOT_DEVICE.SMART_MONITORING_DEVICE]: 'smart_monitoring_devices',
  [CATEGORY_4S_IOT_DEVICE.CONFINED_SPACE]: 'confined_space_devices',
  [CATEGORY_4S_IOT_DEVICE.LOCK_KEY]: 'lock_key_devices',
  [CATEGORY_4S_IOT_DEVICE.SCAFFOLD_COUPLER]: 'scaffold_coupler_devices',
  [CATEGORY_4S_IOT_DEVICE.MOBILE_PLANT_OPERATION]: 'mobile_plant_devices',
  [CATEGORY_4S_IOT_DEVICE.AI_MONITORING]: 'ai_monitoring_devices',
};

export async function cleanupPullE2eData(app: INestApplication): Promise<void> {
  const sequelize = app.get<Sequelize>(getConnectionToken());
  const dbName =
    (typeof (sequelize as any).getDatabaseName === 'function'
      ? (sequelize as any).getDatabaseName()
      : null) ??
    (sequelize as any).config?.database ??
    (sequelize as any).options?.database ??
    process.env.DB_DATABASE;
  if (!dbName) return;

  const [alertTables] = (await sequelize.query(
    `SELECT TABLE_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = ? AND COLUMN_NAME = 'alertId'`,
    { replacements: [dbName] },
  )) as [{ TABLE_NAME: string }[], unknown];
  for (const row of alertTables ?? []) {
    await sequelize.query(`DELETE FROM \`${row.TABLE_NAME}\` WHERE alertId LIKE ?`, {
      replacements: [`${E2E_PULL_PREFIX}%`],
    });
  }

  const [deviceSnTables] = (await sequelize.query(
    `SELECT TABLE_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = ? AND COLUMN_NAME = 'deviceSn'`,
    { replacements: [dbName] },
  )) as [{ TABLE_NAME: string }[], unknown];
  for (const row of deviceSnTables ?? []) {
    await sequelize.query(`DELETE FROM \`${row.TABLE_NAME}\` WHERE deviceSn LIKE ?`, {
      replacements: [`${E2E_PULL_PREFIX}%`],
    });
  }

  const [epermitTables] = (await sequelize.query(
    `SELECT TABLE_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = ? AND COLUMN_NAME = 'epermitId'`,
    { replacements: [dbName] },
  )) as [{ TABLE_NAME: string }[], unknown];
  for (const r of epermitTables ?? []) {
    const table = r.TABLE_NAME;
    await sequelize.query(`DELETE FROM \`${table}\` WHERE epermitId LIKE ?`, {
      replacements: [`${E2E_PULL_PREFIX}%`],
    });
  }
}

export function getPublishCallsByPattern(publishCalls: PublishCall[], pattern: string): PublishCall[] {
  return publishCalls.filter((c) => c.pattern === pattern);
}

export function getIotDevice4SPayloads(
  publishCalls: PublishCall[],
): { type: string; data: unknown[]; siteId: string }[] {
  return getPublishCallsByPattern(publishCalls, QUEUE_MESSAGE_PATTERNS.IOT_DEVICE_4S).map(
    (c) => c.payload as { type: string; data: unknown[]; siteId: string },
  );
}

export function getSoftwareInsertPayloads(
  publishCalls: PublishCall[],
): { type: string; category4S: string; data: unknown[]; siteId: string }[] {
  return getPublishCallsByPattern(publishCalls, QUEUE_MESSAGE_PATTERNS.SOFTWARE_INSERT_DATA).map(
    (c) => c.payload as { type: string; category4S: string; data: unknown[]; siteId: string },
  );
}

/** Required keys per software category4S for AddSoftwareItemDto validation. */
export const SOFTWARE_ITEM_REQUIRED_KEYS_BY_CATEGORY: Record<string, { root: string[]; nested: Record<string, string[]> }> = {
  [CATEGORY_4S_SOFTWARE.E_PERMIT]: {
    root: ['siteId', 'cicSiteId', 'epermitProperties'],
    nested: {
      epermitProperties: ['epermitId', 'epermitName', 'epermitUrl', 'epermitStatus', 'expirationTime', 'createTime'],
    },
  },
  [CATEGORY_4S_SOFTWARE.DIGITALISED_TRACKING_SYSTEM]: {
    root: ['siteId', 'cicSiteId', 'plantToolProperties'],
    nested: {
      plantToolProperties: ['deviceSn', 'deviceStatus', 'machineId', 'type', 'operators', 'entryDate', 'departureDate', 'checkStatus', 'imageUrl', 'model', 'safeLoad', 'brand', 'voltage', 'manufacturer', 'certificateNumber', 'certificateStartDate', 'certificateEndDate', 'certificateStatus', 'inspectorId', 'inspectorName', 'manufactureDate', 'creator', 'createTime'],
    },
  },
  [CATEGORY_4S_SOFTWARE.VR_TRAINING]: {
    root: ['siteId', 'cicSiteId', 'trainingRecordProperties'],
    nested: {
      trainingRecordProperties: ['trainingId', 'trainingType', 'trainingName', 'disclosingParty', 'disclosingRecipient'],
    },
  },
};

/** Assert software data item has correct DTO shape for category4S. */
export function assertSoftwareItemMatchesDto(item: Record<string, unknown>, category4S: string): void {
  const keys = SOFTWARE_ITEM_REQUIRED_KEYS_BY_CATEGORY[category4S];
  if (!keys) return;
  for (const k of keys.root) {
    expect(item).toHaveProperty(k);
  }
  for (const [nestedKey, nestedKeys] of Object.entries(keys.nested)) {
    const nested = item[nestedKey] as Record<string, unknown>;
    expect(nested).toBeDefined();
    for (const k of nestedKeys) {
      expect(nested).toHaveProperty(k);
    }
  }
}

/** Required keys per device category4S for PushDeviceDto validation. */
export const DEVICE_ITEM_REQUIRED_KEYS_BY_CATEGORY: Record<string, { root: string[]; deviceProperties: string[]; optional?: string[] }> = {
  [CATEGORY_4S_IOT_DEVICE.MEWP]: {
    root: ['category4S', 'siteId', 'cicSiteId', 'pushAt', 'deviceProperties', 'additionalProperties'],
    deviceProperties: ['deviceSn', 'deviceName'],
  },
  [CATEGORY_4S_IOT_DEVICE.TOWER_CRANE]: {
    root: ['category4S', 'siteId', 'cicSiteId', 'pushAt', 'deviceProperties', 'machineProperties', 'additionalProperties'],
    deviceProperties: ['deviceSn', 'deviceName'],
  },
  [CATEGORY_4S_IOT_DEVICE.SMART_MONITORING_DEVICE]: {
    root: ['category4S', 'siteId', 'cicSiteId', 'pushAt', 'deviceProperties', 'worker', 'additionalProperties'],
    deviceProperties: ['deviceSn', 'deviceName'],
  },
  [CATEGORY_4S_IOT_DEVICE.CONFINED_SPACE]: {
    root: ['category4S', 'siteId', 'cicSiteId', 'pushAt', 'deviceProperties', 'additionalProperties'],
    deviceProperties: ['deviceSn', 'deviceName', 'spaceName', 'locationType'],
  },
  [CATEGORY_4S_IOT_DEVICE.LOCK_KEY]: {
    root: ['category4S', 'siteId', 'cicSiteId', 'pushAt', 'deviceProperties', 'additionalProperties'],
    deviceProperties: ['deviceSn', 'deviceName', 'lockType', 'blnState', 'locationType'],
  },
  [CATEGORY_4S_IOT_DEVICE.SCAFFOLD_COUPLER]: {
    root: ['category4S', 'siteId', 'cicSiteId', 'pushAt', 'deviceProperties', 'additionalProperties'],
    deviceProperties: ['deviceSn', 'deviceName', 'expirationTime', 'deviceType', 'direction'],
  },
  [CATEGORY_4S_IOT_DEVICE.MOBILE_PLANT_OPERATION]: {
    root: ['category4S', 'siteId', 'cicSiteId', 'pushAt', 'deviceProperties', 'machineProperties', 'additionalProperties'],
    deviceProperties: ['deviceSn', 'deviceName'],
  },
  [CATEGORY_4S_IOT_DEVICE.AI_MONITORING]: {
    root: ['category4S', 'siteId', 'cicSiteId', 'pushAt', 'deviceProperties', 'machineProperties', 'additionalProperties'],
    deviceProperties: ['deviceSn', 'deviceName'],
  },
};

/** Assert device data item has correct DTO shape for category4S. */
export function assertDeviceItemMatchesDto(item: Record<string, unknown>, category4S: string): void {
  const keys = DEVICE_ITEM_REQUIRED_KEYS_BY_CATEGORY[category4S];
  if (!keys) return;
  for (const k of keys.root) {
    expect(item).toHaveProperty(k);
  }
  const dp = item.deviceProperties as Record<string, unknown>;
  expect(dp).toBeDefined();
  for (const k of keys.deviceProperties) {
    expect(dp).toHaveProperty(k);
  }
}

export function getMeasurementPayloadsByPattern(
  publishCalls: PublishCall[],
  pattern: string,
): { type: string; data: unknown[]; siteId: string }[] {
  return getPublishCallsByPattern(publishCalls, pattern).map(
    (c) => c.payload as { type: string; data: unknown[]; siteId: string },
  );
}

export function getAlertPayloadsByPattern(
  publishCalls: PublishCall[],
  pattern: string,
): { type: string; data: unknown[]; siteId: string }[] {
  return getPublishCallsByPattern(publishCalls, pattern).map(
    (c) => c.payload as { type: string; data: unknown[]; siteId: string },
  );
}

export function buildMockMewpDeviceList(
  count: number,
  deviceSnPrefix: string = E2E_PULL_PREFIX,
): Record<string, unknown>[] {
  return Array.from({ length: count }, (_, i) => ({
    category4S: 'mewp',
    siteId: E2E_PULL_SITE_ID,
    cicSiteId: E2E_PULL_CIC_SITE_ID,
    pushAt: '2025-01-06T14:40:16+08:00',
    deviceProperties: {
      deviceSn: `${deviceSnPrefix}-mewp-${String(i + 1).padStart(3, '0')}`,
      deviceName: `e2e mewp device ${i + 1}`,
    },
    additionalProperties: { remark: 'e2e pull' },
  }));
}

export function buildMockEPermitSoftwareList(
  count: number,
  prefix: string = E2E_PULL_PREFIX,
): Record<string, unknown>[] {
  return Array.from({ length: count }, (_, i) => ({
    siteId: E2E_PULL_SITE_ID,
    cicSiteId: E2E_PULL_CIC_SITE_ID,
    epermitProperties: {
      epermitId: `${prefix}-epermit-${String(i + 1).padStart(3, '0')}`,
      epermitName: `e2e e-permit ${i + 1}`,
      epermitUrl: 'https://example.com/e2e-permit.pdf',
      epermitStatus: 1,
      expirationTime: '2025-01-10T00:00:01+08:00',
      createTime: '2025-05-16T09:00:01+08:00',
    },
  }));
}

/** Minimal SP vendor software list shape for digitalised-tracking-system pull e2e. */
export function buildMockDigitalTrackingSoftwareList(
  count: number,
  prefix: string = E2E_PULL_PREFIX,
): Record<string, unknown>[] {
  return Array.from({ length: count }, (_, i) => ({
    siteId: E2E_PULL_SITE_ID,
    cicSiteId: E2E_PULL_CIC_SITE_ID,
    category4S: 'digitalised-tracking-system',
    plantToolProperties: {
      machineId: '1504855704',
      machineType: '145',
      type: 1,
      deviceSn: `${prefix}-dt-${String(i + 1).padStart(3, '0')}`,
      deviceStatus: 1,
      operators: 'zhangsan,lisi',
      entryDate: '2025-05-16',
      departureDate: '2026-05-16',
      imageUrl: 'https://xxxx.jpeg',
      model: 'DGA402',
      safeLoad: '27.82T',
      brand: 'Makita',
      voltage: 2,
      manufacturer: 'test manufacturer',
      manufactureDate: '2025-04-08',
      certificateNumber: 'c0001',
      certificateStartDate: '2025-10-08',
      certificateEndDate: '2026-10-08',
      certificateStatus: 0,
      checkStatus: 1,
      inspectorId: 4839480343,
      inspectorName: 'kris',
      createTime: '2025-05-16T09:00:01+08:00',
      creator: 'kris',
    },
    additionalProperties: { remark: 'e2e pull digital-tracking' },
  }));
}

/** Minimal SP vendor software list shape for vr-training pull e2e. */
export function buildMockVRTrainingSoftwareList(
  count: number,
  prefix: string = E2E_PULL_PREFIX,
): Record<string, unknown>[] {
  return Array.from({ length: count }, (_, i) => ({
    siteId: E2E_PULL_SITE_ID,
    cicSiteId: E2E_PULL_CIC_SITE_ID,
    category4S: 'vr-training',
    trainingRecordProperties: {
      trainingId: `${prefix}-vr-${String(i + 1).padStart(3, '0')}`,
      trainingType: 1,
      trainingName: 'Safety Training',
      disclosingParty: 'Company A',
      disclosingRecipient: ['John', 'Doe'],
    },
    additionalProperties: { remark: 'e2e pull vr-training' },
  }));
}

/**
 * Count digital tracking rows by deviceSn prefix in digital_tracking_devices table.
 */
export async function countDigitalTrackingByPrefix(
  app: INestApplication,
  deviceSnPrefix: string,
): Promise<number> {
  const sequelize = app.get<Sequelize>(getConnectionToken());
  const tableName = getTableName('digital_tracking_devices');
  const rows = await sequelize.query<{ count: string }>(
    `SELECT COUNT(*) as count FROM \`${tableName}\` WHERE deviceSn LIKE ?`,
    { replacements: [`${deviceSnPrefix}%`], type: QueryTypes.SELECT },
  );
  const first = Array.isArray(rows) ? rows[0] : undefined;
  return Number(first?.count ?? 0);
}

/**
 * Count VR training rows by trainingId prefix in vr_safety_training_sessions table.
 */
export async function countVRTrainingByPrefix(
  app: INestApplication,
  trainingIdPrefix: string,
): Promise<number> {
  const sequelize = app.get<Sequelize>(getConnectionToken());
  const tableName = getTableName('vr_safety_training_sessions');
  const rows = await sequelize.query<{ count: string }>(
    `SELECT COUNT(*) as count FROM \`${tableName}\` WHERE trainingId LIKE ?`,
    { replacements: [`${trainingIdPrefix}%`], type: QueryTypes.SELECT },
  );
  const first = Array.isArray(rows) ? rows[0] : undefined;
  return Number(first?.count ?? 0);
}
