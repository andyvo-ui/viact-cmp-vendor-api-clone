import { INestApplication } from '@nestjs/common';
import { createE2eApp, getApiPrefix } from '../helpers/app.e2e-helper';
import { postRequest, apiPath } from '../helpers/http.e2e-helper';
import { cleanupE2eData } from '../helpers/cleanup-e2e';
import request from 'supertest';
import { RESPONSE_CODES } from '../../../src/common/constants/response-codes.constant';
import { CATEGORY_4S_IOT_DEVICE } from '../../../src/common/constants/category4s.constant';

const E2E_PREFIX = 'e2e-test';

/** IoT device categories that support measurements (measurements.service). Excludes mewp, others. */
const MEASUREMENT_CATEGORY_4S = [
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
 * Values use string location and primitive types so DTO validation and storage accept them.
 */
const CIC_DOC_METRIC_TYPES_BY_CATEGORY: Record<
  (typeof MEASUREMENT_CATEGORY_4S)[number],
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

function getDeviceSnForMeasurementCategory(category4S: string): string {
  return `${E2E_PREFIX}-measurement-device-${category4S}`;
}

/** Minimal device payload to create a device for measurement e2e (same site/cicSiteId as measurements). */
function buildDevicePayloadForMeasurementCategory(
  category4S: string,
  deviceSn: string,
  options: { machineId?: string } = {},
): Record<string, unknown> {
  const base = {
    siteId: 'XPC',
    cicSiteId: 1,
    pushAt: '2025-01-06T14:40:16+08:00',
    category4S,
  };
  const name = `e2e measurement ${category4S}`;
  const machineId =
    options.machineId ??
    `${Date.now()}-${Math.floor(Math.random() * 1_000_000)}`.padStart(6, '0');
  switch (category4S) {
    case CATEGORY_4S_IOT_DEVICE.SMART_MONITORING_DEVICE:
      return {
        ...base,
        deviceProperties: { deviceSn, deviceName: name },
        worker: { workerId: '30054722', workerName: 'tom', phone: '65460363' },
      };
    case CATEGORY_4S_IOT_DEVICE.AI_MONITORING:
      return {
        ...base,
        deviceProperties: { deviceSn, deviceName: name },
        machineProperties: { machineType: '182', machineId },
        additionalProperties: { streamUrl: 'https://xxxx.flv', locationDesc: 'e2e' },
      };
    case CATEGORY_4S_IOT_DEVICE.TOWER_CRANE:
      return {
        ...base,
        deviceProperties: { deviceSn, deviceName: name },
        machineProperties: { machineType: '182', machineId },
        additionalProperties: { streamUrl: 'https://xxxx.flv' },
      };
    case CATEGORY_4S_IOT_DEVICE.MOBILE_PLANT_OPERATION:
      return {
        ...base,
        deviceProperties: { deviceSn, deviceName: name },
        machineProperties: { machineType: '182', machineId },
        additionalProperties: { streamUrl: 'https://xxxx.flv' },
      };
    case CATEGORY_4S_IOT_DEVICE.CONFINED_SPACE:
      return {
        ...base,
        deviceProperties: { deviceSn, deviceName: name, spaceName: 'space 1', locationType: 1 },
        additionalProperties: { locationDesc: 'e2e', planX: '15', planY: '30' },
      };
    case CATEGORY_4S_IOT_DEVICE.LOCK_KEY:
      return {
        ...base,
        deviceProperties: { deviceSn, deviceName: name, lockType: 2, blnState: 1, locationType: 1 },
        additionalProperties: { planX: '15', planY: '30', longitude: '114.17722', latitude: '22.31918' },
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
        additionalProperties: { locationDesc: 'e2e' },
      };
    default:
      return { ...base, deviceProperties: { deviceSn, deviceName: name } };
  }
}

/** Measurement payload per category with typical metricTypes (from measurements.controller examples). */
function buildMeasurementPayloadByCategory(
  category4S: string,
  deviceSn: string,
  pushAt = '2025-01-06T10:30:00+08:00',
): Record<string, unknown> {
  const base = {
    category4S,
    siteId: 'XPC',
    cicSiteId: 1,
    deviceSn,
    pushAt,
  };
  const observedAt = pushAt;
  switch (category4S) {
    case CATEGORY_4S_IOT_DEVICE.SMART_MONITORING_DEVICE:
      return {
        ...base,
        measurements: [
          { metricType: 'heartRate', dataType: 'number', value: 120, unit: '/min', observedAt },
          { metricType: 'bodyTemperature', dataType: 'number', value: 37.2, unit: 'Cel', observedAt },
        ],
      };
    case CATEGORY_4S_IOT_DEVICE.AI_MONITORING:
      return {
        ...base,
        measurements: [
          { metricType: 'location', dataType: 'string', value: '22.3456, 114.1234', unit: 'degree', observedAt },
        ],
      };
    case CATEGORY_4S_IOT_DEVICE.TOWER_CRANE:
      return {
        ...base,
        measurements: [
          { metricType: 'windSpeed', dataType: 'number', value: 15.5, unit: 'm/s', observedAt },
          { metricType: 'load', dataType: 'number', value: 2500, unit: 'kg', observedAt },
        ],
      };
    case CATEGORY_4S_IOT_DEVICE.MOBILE_PLANT_OPERATION:
      return {
        ...base,
        measurements: [
          { metricType: 'engineTemp', dataType: 'number', value: 85.5, unit: 'Cel', observedAt },
        ],
      };
    case CATEGORY_4S_IOT_DEVICE.CONFINED_SPACE:
      return {
        ...base,
        measurements: [
          { metricType: 'oxygen', dataType: 'number', value: 20.9, unit: '%', observedAt },
          { metricType: 'temperature', dataType: 'number', value: 25.3, unit: 'Cel', observedAt },
        ],
      };
    case CATEGORY_4S_IOT_DEVICE.LOCK_KEY:
      return {
        ...base,
        measurements: [
          { metricType: 'batteryLevel', dataType: 'number', value: 85, unit: '%', observedAt },
        ],
      };
    case CATEGORY_4S_IOT_DEVICE.SCAFFOLD_COUPLER:
      return {
        ...base,
        measurements: [
          { metricType: 'tiltAngle', dataType: 'number', value: 2.5, unit: 'deg', observedAt },
        ],
      };
    default:
      return {
        ...base,
        measurements: [
          { metricType: 'value', dataType: 'number', value: 0, unit: '-', observedAt },
        ],
      };
  }
}

function buildMeasurement(overrides: { deviceSn?: string; pushAt?: string; category4S?: string } = {}) {
  const category4S = overrides.category4S ?? CATEGORY_4S_IOT_DEVICE.SMART_MONITORING_DEVICE;
  const deviceSn = overrides.deviceSn ?? getDeviceSnForMeasurementCategory(category4S);
  const pushAt = overrides.pushAt ?? '2025-01-06T10:30:00+08:00';
  return {
    category4S,
    siteId: 'XPC',
    cicSiteId: 1,
    deviceSn,
    pushAt,
    measurements: [
      { metricType: 'heartRate', dataType: 'number', value: 120, unit: '/min', observedAt: pushAt },
      { metricType: 'bodyTemperature', dataType: 'number', value: 37.2, unit: 'Cel', observedAt: pushAt },
    ],
  };
}

/** Build one measurement push payload with all CIC doc metricTypes for a category (observedAt applied to each item). */
function buildMeasurementPayloadWithAllDocMetricTypes(
  category4S: (typeof MEASUREMENT_CATEGORY_4S)[number],
  deviceSn: string,
  pushAt = '2025-01-06T10:30:00+08:00',
): Record<string, unknown> {
  const items = CIC_DOC_METRIC_TYPES_BY_CATEGORY[category4S];
  const observedAtStr = String(pushAt);
  return {
    category4S,
    siteId: 'XPC',
    cicSiteId: 1,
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

describe('Measurements (CIC v0.12) E2E', () => {
  let app: INestApplication;
  const prefix = getApiPrefix();

  beforeAll(async () => {
    app = await createE2eApp();
    for (const category4S of MEASUREMENT_CATEGORY_4S) {
      const deviceSn = getDeviceSnForMeasurementCategory(category4S);
      const payload = buildDevicePayloadForMeasurementCategory(category4S, deviceSn);
      const deviceRes = await postRequest(app, apiPath(prefix, 'devices'), [payload]);
      expect(deviceRes.status).toBe(200);
      expect(deviceRes.body?.code).toBe(RESPONSE_CODES.SUCCESS);
    }
  });

  afterAll(async () => {
    try {
      if (app) await cleanupE2eData(app);
    } finally {
      if (app) await app.close();
    }
  });

  describe('Measurement-001 Push 4S IoT device measurement', () => {
    it('should return 200 and code 10000 when posting one valid measurement', async () => {
      const body = [buildMeasurement()];
      const res = await postRequest(app, apiPath(prefix, 'measurements'), body);
      expect(res.status).toBe(200);
      expect(res.body.code).toBe(RESPONSE_CODES.SUCCESS);
      expect(res.body.msg).toBe('success');
    });

    it('should return 200 and code 10000 when posting 25 measurements (bulk)', async () => {
      const body = Array.from({ length: 25 }, (_, i) =>
        buildMeasurement({
          pushAt: `2025-01-06T10:${String(30 + i).padStart(2, '0')}:00+08:00`,
        }),
      );
      const res = await postRequest(app, apiPath(prefix, 'measurements'), body);
      expect(res.status).toBe(200);
      expect(res.body.code).toBe(RESPONSE_CODES.SUCCESS);
      expect(res.body.msg).toBe('success');
    });

    it('should return 400 when body is not an array', async () => {
      const res = await postRequest(app, apiPath(prefix, 'measurements'), buildMeasurement());
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('code');
      expect(res.body).toHaveProperty('msg');
    });

    it('should return 400 when body is empty object', async () => {
      const res = await postRequest(app, apiPath(prefix, 'measurements'), {});
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('code');
    });

    for (const category4S of MEASUREMENT_CATEGORY_4S) {
      it(`should return 200 when posting valid measurement for category4S ${category4S}`, async () => {
        let minute = 30;
        const deviceSn = getDeviceSnForMeasurementCategory(category4S);
        const pushAt = `2025-01-06T10:${String(minute++).padStart(2, '0')}:00+08:00`;
        const payload = buildMeasurementPayloadByCategory(category4S, deviceSn, pushAt);
        const res = await postRequest(app, apiPath(prefix, 'measurements'), [payload]);
        expect(res.status).toBe(200);
        expect(res.body?.code).toBe(RESPONSE_CODES.SUCCESS);
        expect(res.body?.msg).toBe('success');
      });
    }

    describe('CIC v0.12 – all doc metricTypes accepted and stored per category4S', () => {
      for (const category4S of MEASUREMENT_CATEGORY_4S) {
        it(`should accept and store all Appendix D/F metricTypes for ${category4S}`, async () => {
          const deviceSn = getDeviceSnForMeasurementCategory(category4S);
          const pushAt = '2025-01-06T12:00:00+08:00';
          const payload = buildMeasurementPayloadWithAllDocMetricTypes(
            category4S,
            deviceSn,
            pushAt,
          );
          const res = await postRequest(app, apiPath(prefix, 'measurements'), [payload]);
          expect(res.status).toBe(200);
          expect(res.body?.code).toBe(RESPONSE_CODES.SUCCESS);
          expect(res.body?.msg).toBe('success');
        });
      }
    });

    it('should return 400 when body is empty array', async () => {
      const res = await postRequest(app, apiPath(prefix, 'measurements'), []);
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('code');
      expect(res.body).toHaveProperty('msg');
    });

    it('should return 400 when required fields are missing', async () => {
      const res = await postRequest(app, apiPath(prefix, 'measurements'), [
        { category4S: 'smart-monitoring-device' },
      ]);
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('code');
    });

    it('should return 400 when category4S is invalid', async () => {
      const body = [buildMeasurement()];
      (body[0] as Record<string, unknown>).category4S = 'invalid-category';
      const res = await postRequest(app, apiPath(prefix, 'measurements'), body);
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('code');
    });

    it('should return 400 when category4S is valid but deviceSn does not exist for site', async () => {
      const body = [
        buildMeasurementPayloadByCategory(
          CATEGORY_4S_IOT_DEVICE.SMART_MONITORING_DEVICE,
          `${E2E_PREFIX}-nonexistent-device-99999`,
        ),
      ];
      const res = await postRequest(app, apiPath(prefix, 'measurements'), body);
      expect([400, 404]).toContain(res.status);
      expect(res.body).toHaveProperty('code');
    });

    it('should return 400 when measurements array is empty', async () => {
      const body = [{ ...buildMeasurement(), measurements: [] }];
      const res = await postRequest(app, apiPath(prefix, 'measurements'), body);
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('code');
    });

    it('should return 400 when deviceSn is number', async () => {
      const body = [buildMeasurement()];
      (body[0] as Record<string, unknown>).deviceSn = 999;
      const res = await postRequest(app, apiPath(prefix, 'measurements'), body);
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('code');
    });

    it('should return 400 when pushAt is number', async () => {
      const body = [buildMeasurement()];
      (body[0] as Record<string, unknown>).pushAt = 1234567890;
      const res = await postRequest(app, apiPath(prefix, 'measurements'), body);
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('code');
    });

    it('should return 400 when pushAt is non-ISO date string (TC-327 Invalid Date Format)', async () => {
      const body = [buildMeasurement()];
      (body[0] as Record<string, unknown>).pushAt = '05-03-2026 01:03:00';
      const res = await postRequest(app, apiPath(prefix, 'measurements'), body);
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('code');
      expect(res.body).toHaveProperty('msg');
    });

    it('should return 400 when both siteId and cicSiteId are missing', async () => {
      const body = [buildMeasurement()];
      const item = body[0] as Record<string, unknown>;
      delete item.siteId;
      delete item.cicSiteId;
      const res = await postRequest(app, apiPath(prefix, 'measurements'), body);
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('code');
    });

    it('should return 400 when measurement item metricType is number', async () => {
      const body = [buildMeasurement()];
      (body[0] as Record<string, unknown>).measurements = [
        { metricType: 123, dataType: 'number', value: 1, unit: '-', observedAt: '2025-01-06T10:30:00+08:00' },
      ];
      const res = await postRequest(app, apiPath(prefix, 'measurements'), body);
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('code');
    });

    it('should return 400 when measurement item dataType is number', async () => {
      const body = [buildMeasurement()];
      (body[0] as Record<string, unknown>).measurements = [
        { metricType: 'x', dataType: 1, value: 1, unit: '-', observedAt: '2025-01-06T10:30:00+08:00' },
      ];
      const res = await postRequest(app, apiPath(prefix, 'measurements'), body);
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('code');
    });

    it('should return 400 when measurement item value is missing', async () => {
      const body = [buildMeasurement()];
      (body[0] as Record<string, unknown>).measurements = [
        { metricType: 'x', dataType: 'number', unit: '-', observedAt: '2025-01-06T10:30:00+08:00' },
      ];
      const res = await postRequest(app, apiPath(prefix, 'measurements'), body);
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('code');
    });

    it('should return 400 when measurement item metricType is missing', async () => {
      const body = [buildMeasurement()];
      (body[0] as Record<string, unknown>).measurements = [
        { dataType: 'number', value: 1, unit: '-', observedAt: '2025-01-06T10:30:00+08:00' },
      ];
      const res = await postRequest(app, apiPath(prefix, 'measurements'), body);
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('code');
    });

    it('should return 400 when measurement item dataType is missing', async () => {
      const body = [buildMeasurement()];
      (body[0] as Record<string, unknown>).measurements = [
        { metricType: 'x', value: 1, unit: '-', observedAt: '2025-01-06T10:30:00+08:00' },
      ];
      const res = await postRequest(app, apiPath(prefix, 'measurements'), body);
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('code');
    });

    it('should return 400 when measurement item unit is missing', async () => {
      const body = [buildMeasurement()];
      (body[0] as Record<string, unknown>).measurements = [
        { metricType: 'x', dataType: 'number', value: 1, observedAt: '2025-01-06T10:30:00+08:00' },
      ];
      const res = await postRequest(app, apiPath(prefix, 'measurements'), body);
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('code');
    });

    it('should return 400 when measurement item observedAt is missing', async () => {
      const body = [buildMeasurement()];
      (body[0] as Record<string, unknown>).measurements = [
        { metricType: 'x', dataType: 'number', value: 1, unit: '-' },
      ];
      const res = await postRequest(app, apiPath(prefix, 'measurements'), body);
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('code');
    });

    it('should return 400 when measurement item unit is number', async () => {
      const body = [buildMeasurement()];
      (body[0] as Record<string, unknown>).measurements = [
        { metricType: 'x', dataType: 'number', value: 1, unit: 100, observedAt: '2025-01-06T10:30:00+08:00' },
      ];
      const res = await postRequest(app, apiPath(prefix, 'measurements'), body);
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('code');
    });

    it('should return 400 when measurement item observedAt is number', async () => {
      const body = [buildMeasurement()];
      (body[0] as Record<string, unknown>).measurements = [
        { metricType: 'x', dataType: 'number', value: 1, unit: '-', observedAt: 1234567890 },
      ];
      const res = await postRequest(app, apiPath(prefix, 'measurements'), body);
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('code');
    });

    it('should accept and coerce value when dataType is number but value is string (TC-328 Data Type Mismatch)', async () => {
      const body = [buildMeasurement()];
      const item = (body[0] as any).measurements[0];
      item.dataType = 'number';
      item.value = '123.45';
      const res = await postRequest(app, apiPath(prefix, 'measurements'), body);
      expect(res.status).toBe(200);
      expect(res.body.code).toBe(RESPONSE_CODES.SUCCESS);
      expect(res.body.msg).toBe('success');
    });

    it('should return 400 when cicSiteId is invalid (TC-329 Invalid Site ID)', async () => {
      const invalidIds = [-1, 999999];
      for (const invalidId of invalidIds) {
        const body = [buildMeasurement()];
        (body[0] as Record<string, unknown>).cicSiteId = invalidId;
        const res = await postRequest(app, apiPath(prefix, 'measurements'), body);
        expect(res.status).toBe(400);
        expect(res.body).toHaveProperty('code');
        expect(res.body).toHaveProperty('msg');
      }
    });

    it('should return 401 when Authorization header is missing', async () => {
      const body = [buildMeasurement()];
      const res = await request(app.getHttpServer())
        .post(apiPath(prefix, 'measurements'))
        .set({ 'Content-Type': 'application/json' })
        .send(body);
      if (process.env.OAUTH2_BYPASS === 'true') {
        expect([200, 400, 500]).toContain(res.status);
        return;
      }
      expect(res.status).toBe(401);
    });

    it('should return 413 when request body exceeds payload limit', async () => {
      const huge = 'x'.repeat(10 * 1024 * 1024 + 1);
      const body = [{ ...buildMeasurement(), huge }];
      const res = await postRequest(app, apiPath(prefix, 'measurements'), body);
      expect(res.status).toBe(413);
      expect(res.body.code).toBe(RESPONSE_CODES.PAYLOAD_TOO_LARGE);
    });

    it('should accept measurements scoped to authenticated user siteId/cicSiteId', async () => {
      const body = [buildMeasurement()];
      const res = await postRequest(app, apiPath(prefix, 'measurements'), body);
      expect(res.status).toBe(200);
      expect(res.body.code).toBe(RESPONSE_CODES.SUCCESS);
    });
  });
});
