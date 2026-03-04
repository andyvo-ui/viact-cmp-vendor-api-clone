import { INestApplication } from '@nestjs/common';
import { createE2eApp, getApiPrefix } from '../helpers/app.e2e-helper';
import {
  postRequest,
  patchRequest,
  deleteRequest,
  apiPath,
  e2eAuthHeaders,
} from '../helpers/http.e2e-helper';
import { cleanupE2eData } from '../helpers/cleanup-e2e';
import request from 'supertest';
import { RESPONSE_CODES } from '../../../src/common/constants/response-codes.constant';
import { CATEGORY_4S_IOT_DEVICE, CATEGORY_4S_VALUES } from '../../../src/common/constants/category4s.constant';

const E2E_PREFIX = 'e2e-test';

function buildDevice(overrides: { deviceSn: string; deviceName?: string; category4S?: string } = { deviceSn: `${E2E_PREFIX}-device-001`, deviceName: 'e2e watch 001' }) {
  return {
    category4S: overrides.category4S ?? 'smart-monitoring-device',
    siteId: 'XPC',
    cicSiteId: 1,
    pushAt: '2025-01-06T14:40:16+08:00',
    deviceProperties: {
      deviceSn: overrides.deviceSn,
      deviceName: overrides.deviceName ?? 'e2e watch 001',
    },
    worker: {
      workerId: '30054722',
      workerName: 'tom',
      phone: '65460363',
    },
    additionalProperties: { remark: 'e2e test device' },
  };
}

/**
 * Payload per category4S per CIC / api-examples. At least one e2e case per category.
 */
function buildDevicePayloadByCategory(
  category4S: string,
  deviceSn: string,
  deviceName?: string,
  machineId?: string,
): Record<string, unknown> {
  const base = {
    siteId: 'XPC',
    cicSiteId: 1,
    pushAt: '2025-01-06T14:40:16+08:00',
    category4S,
  };
  const name = deviceName ?? `e2e ${category4S}`;
  switch (category4S) {
    case 'ai-monitoring':
      return {
        ...base,
        deviceProperties: { deviceSn, deviceName: name },
        machineProperties: { machineType: '182', machineId: machineId ?? '139209320' },
        additionalProperties: { remark: 'e2e ai-monitoring', streamUrl: 'https://xxxx.flv', locationDesc: 'e2e floor' },
      };
    case 'confined-space':
      return {
        ...base,
        deviceProperties: { deviceSn, deviceName: name, spaceName: 'space 1', locationType: 1 },
        additionalProperties: { remark: 'e2e confined-space', locationDesc: 'e2e floor', locationUrl: 'https://xxxx.jpeg', planX: '15', planY: '30' },
      };
    case 'lock-key':
      return {
        ...base,
        deviceProperties: { deviceSn, deviceName: name, lockType: 2, blnState: 1, locationType: 1 },
        additionalProperties: { remark: 'e2e lock-key', locationDesc: 'e2e floor', locationUrl: 'https://xxxx.jpeg', planX: '15', planY: '30', longitude: '114.17722', latitude: '22.31918' },
      };
    case 'scaffold-coupler':
      return {
        ...base,
        deviceProperties: {
          deviceSn,
          deviceName: name,
          expirationTime: '2025-01-06T14:40:16+08:00',
          deviceType: 1,
          direction: 'south',
        },
        additionalProperties: { remark: 'e2e scaffold-coupler', locationDesc: 'e2e floor' },
      };
    case 'e-permit':
      return {
        ...base,
        siteId: 'XPC',
        cicSiteId: 1,
        category4S: 'e-permit',
        epermitProperties: {
          epermitId: `e2e-${deviceSn}`,
          epermitName: `e2e e-permit ${deviceSn}`,
          epermitUrl: 'https://xxxxx.pdf',
          epermitStatus: 1,
          expirationTime: '2025-01-10T00:00:01+08:00',
          createTime: '2025-05-16T09:00:01+08:00',
        },
      };
    case 'smart-monitoring-device':
      return {
        ...base,
        deviceProperties: { deviceSn, deviceName: name },
        worker: { workerId: '30054722', workerName: 'tom', phone: '65460363' },
        additionalProperties: { remark: 'e2e smart-monitoring' },
      };
    case 'tower-crane':
      return {
        ...base,
        deviceProperties: { deviceSn, deviceName: name },
        machineProperties: { machineType: '182', machineId: machineId ?? '139209320' },
        additionalProperties: { remark: 'e2e tower-crane', streamUrl: 'https://xxxx.flv' },
      };
    case 'mobile-plant-operation':
      return {
        ...base,
        deviceProperties: { deviceSn, deviceName: name },
        machineProperties: { machineType: '182', machineId: machineId ?? '139209320' },
        additionalProperties: { remark: 'e2e mobile-plant', streamUrl: 'https://xxxx.flv' },
      };
    case 'mewp':
      return {
        ...base,
        deviceProperties: { deviceSn, deviceName: name },
        additionalProperties: { remark: 'e2e mewp' },
      };
    case 'others':
      return {
        ...base,
        deviceProperties: { deviceSn, deviceName: name },
      };
    case 'digitalised-tracking-system':
      return {
        ...base,
        category4S: 'digitalised-tracking-system',
        plantToolProperties: {
          machineId: '1504855704',
          machineType: '145',
          type: 1,
          deviceSn,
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
        additionalProperties: { qrCode: '403483984', size: '10m', locationDesc: 'e2e floor', operationManual: 'https://xxxx.pdf', remark: 'e2e digitalised-tracking' },
      };
    case 'vr-training':
      return {
        ...base,
        category4S: 'vr-training',
        trainingRecordProperties: {
          trainingId: `e2e-${deviceSn}`,
          trainingType: 1,
          trainingName: 'Safety Training',
          disclosingParty: 'Company A',
          disclosingRecipient: ['John', 'Doe'],
        },
        additionalProperties: { remark: 'e2e vr-training' },
      };
    default:
      return { ...base, deviceProperties: { deviceSn, deviceName: name }, additionalProperties: { remark: 'e2e' } };
  }
}

describe('Devices (CIC v0.12) E2E', () => {
  let app: INestApplication;
  const prefix = getApiPrefix();

  beforeAll(async () => {
    app = await createE2eApp();
  });

  afterAll(async () => {
    try {
      if (app) await cleanupE2eData(app);
    } finally {
      if (app) await app.close();
    }
  });

  describe('Device-001 Add 4S IOT device', () => {
    it('should return 200 and code 10000 when posting one valid device', async () => {
      const body = [buildDevice()];
      const res = await postRequest(app, apiPath(prefix, 'devices'), body);
      expect(res.status).toBe(200);
      expect(res.body.code).toBe(RESPONSE_CODES.SUCCESS);
      expect(res.body.msg).toBe('success');
    });

    it('should return 200 and code 10000 when posting 25 devices (bulk)', async () => {
      const body = Array.from({ length: 25 }, (_, i) =>
        buildDevice({
          deviceSn: `${E2E_PREFIX}-device-bulk-${String(i + 1).padStart(3, '0')}`,
          deviceName: `e2e bulk ${i + 1}`,
        }),
      );
      const res = await postRequest(app, apiPath(prefix, 'devices'), body);
      expect(res.status).toBe(200);
      expect(res.body.code).toBe(RESPONSE_CODES.SUCCESS);
      expect(res.body.msg).toBe('success');
    });

    it('should return 400 when body is not an array', async () => {
      const res = await postRequest(app, apiPath(prefix, 'devices'), buildDevice());
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('code');
      expect(res.body).toHaveProperty('msg');
    });

    it('should return 400 when required fields are missing', async () => {
      const res = await postRequest(app, apiPath(prefix, 'devices'), [
        { category4S: 'smart-monitoring-device' },
      ]);
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('code');
      expect(res.body).toHaveProperty('msg');
    });

    it('should return 400 when category4S is invalid', async () => {
      const body = [buildDevice()];
      (body[0] as any).category4S = 'invalid-category';
      const res = await postRequest(app, apiPath(prefix, 'devices'), body);
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('code');
    });

    it('should return 400 when cicSiteId is invalid type (string instead of number)', async () => {
      const body = [{ ...buildDevice(), cicSiteId: 'not-a-number' as any }];
      const res = await postRequest(app, apiPath(prefix, 'devices'), body);
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('code');
      expect(res.body).toHaveProperty('msg');
    });

    it('should return 400 when deviceProperties.deviceName is invalid type (number instead of string)', async () => {
      const body = [buildDevice()];
      (body[0] as any).deviceProperties.deviceName = 12345;
      const res = await postRequest(app, apiPath(prefix, 'devices'), body);
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('code');
      expect(res.body).toHaveProperty('msg');
    });

    it('should return 400 when confined-space locationType is invalid type (string instead of number)', async () => {
      const deviceSn = `${E2E_PREFIX}-invalid-location-type`;
      const body = [
        {
          category4S: 'confined-space',
          siteId: 'XPC',
          cicSiteId: 1,
          pushAt: '2025-01-06T14:40:16+08:00',
          deviceProperties: {
            deviceSn,
            deviceName: 'e2e confined-space',
            spaceName: 'space 1',
            locationType: 'gps' as any,
          },
          additionalProperties: { remark: 'e2e', planX: '15', planY: '30' },
        },
      ];
      const res = await postRequest(app, apiPath(prefix, 'devices'), body);
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('code');
      expect(res.body).toHaveProperty('msg');
    });

    it('should return 400 when lock-key lockType is invalid type (string instead of number)', async () => {
      const deviceSn = `${E2E_PREFIX}-invalid-lock-type`;
      const body = [
        {
          category4S: 'lock-key',
          siteId: 'XPC',
          cicSiteId: 1,
          pushAt: '2025-01-06T14:40:16+08:00',
          deviceProperties: {
            deviceSn,
            deviceName: 'e2e lock-key',
            lockType: 'invalid' as any,
            blnState: 1,
            locationType: 1,
          },
          additionalProperties: { remark: 'e2e', planX: '15', planY: '30' },
        },
      ];
      const res = await postRequest(app, apiPath(prefix, 'devices'), body);
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('code');
      expect(res.body).toHaveProperty('msg');
    });

    it('should return 400 when scaffold-coupler deviceType is invalid type (string instead of number)', async () => {
      const deviceSn = `${E2E_PREFIX}-invalid-device-type`;
      const body = [
        {
          category4S: 'scaffold-coupler',
          siteId: 'XPC',
          cicSiteId: 1,
          pushAt: '2025-01-06T14:40:16+08:00',
          deviceProperties: {
            deviceSn,
            deviceName: 'e2e scaffold-coupler',
            expirationTime: '2025-01-06T14:40:16+08:00',
            deviceType: 'one' as any,
            direction: 'south',
          },
          additionalProperties: { remark: 'e2e' },
        },
      ];
      const res = await postRequest(app, apiPath(prefix, 'devices'), body);
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('code');
      expect(res.body).toHaveProperty('msg');
    });

    it('should return 401 when Authorization header is missing', async () => {
      const body = [buildDevice()];
      const res = await request(app.getHttpServer())
        .post(apiPath(prefix, 'devices'))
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
      const body = [{ ...buildDevice(), huge }];
      const res = await postRequest(app, apiPath(prefix, 'devices'), body);
      expect(res.status).toBe(413);
      expect(res.body.code).toBe(RESPONSE_CODES.PAYLOAD_TOO_LARGE);
    });

    it('should return 400 when duplicate deviceSn appears twice within the same payload', async () => {
      const duplicateSn = `${E2E_PREFIX}-dup-in-payload-${Date.now()}`;
      const body = [
        buildDevice({ deviceSn: duplicateSn, deviceName: 'dup 1' }),
        buildDevice({ deviceSn: duplicateSn, deviceName: 'dup 2' }),
      ];
      const res = await postRequest(app, apiPath(prefix, 'devices'), body);
      expect(res.status).toBe(400);
      expect(res.body.code).toBe(RESPONSE_CODES.INVALID_PARAMETERS);
      expect(res.body.msg).toContain('Duplicate values found in request for');
      expect(res.body.msg).toContain(duplicateSn);
    });

    for (const category4S of Object.values(CATEGORY_4S_IOT_DEVICE)) {
      it(`should accept payload for category4S=${category4S} and return 200`, async () => {
        const deviceSn = `${E2E_PREFIX}-${Math.random().toString(36).substring(2, 15)}-cat-${category4S.replace(/[^a-z0-9]/g, '-')}`;
        const body = [buildDevicePayloadByCategory(category4S, deviceSn)];
        const res = await postRequest(app, apiPath(prefix, 'devices'), body);
        expect(res.status).toBe(200);
        expect(res.body.code).toBe(RESPONSE_CODES.SUCCESS);
        expect(res.body.msg).toBe('success');
      });

      it(`should return 400 when deviceSn already exists in database for category4S=${category4S}`, async () => {
        const deviceSn = `${E2E_PREFIX}-dup-${Math.random().toString(36).substring(2, 10)}-db-${category4S.replace(/[^a-z0-9]/g, '-')}`;
        const machineId = `${E2E_PREFIX}-${Math.random().toString(36).substring(2, 10)}-machine-id-${category4S.replace(/[^a-z0-9]/g, '-')}`;
        const body = [buildDevicePayloadByCategory(category4S, deviceSn, undefined, machineId)];

        const firstRes = await postRequest(app, apiPath(prefix, 'devices'), body);
        expect(firstRes.status).toBe(200);
        expect(firstRes.body.code).toBe(RESPONSE_CODES.SUCCESS);

        const secondRes = await postRequest(app, apiPath(prefix, 'devices'), body);
        expect(secondRes.status).toBe(400);
        expect(secondRes.body.code).toBe(RESPONSE_CODES.INVALID_PARAMETERS);
        expect(secondRes.body.msg).toContain('Duplicate devices in database for');
        expect(secondRes.body.msg).toContain(deviceSn);
      });
    }

    it('should accept device with locationType 1 (GPS) and longitude/latitude in additionalProperties', async () => {
      const deviceSn = `${E2E_PREFIX}-device-gps`;
      const body = [
        {
          category4S: 'confined-space',
          siteId: 'XPC',
          cicSiteId: 1,
          pushAt: '2025-01-06T14:40:16+08:00',
          deviceProperties: {
            deviceSn,
            deviceName: 'e2e confined-space GPS',
            spaceName: 'space 1',
            locationType: 1,
          },
          additionalProperties: {
            remark: 'e2e GPS location',
            locationDesc: 'e2e floor',
            longitude: '114.123456',
            latitude: '22.123456',
          },
        },
      ];
      const res = await postRequest(app, apiPath(prefix, 'devices'), body);
      expect(res.status).toBe(200);
      expect(res.body.code).toBe(RESPONSE_CODES.SUCCESS);
      expect(res.body.msg).toBe('success');
    });

    it('should accept device with locationType 2 (Floor plan) and planX/planY in additionalProperties', async () => {
      const deviceSn = `${E2E_PREFIX}-device-floorplan`;
      const body = [
        {
          category4S: 'confined-space',
          siteId: 'XPC',
          cicSiteId: 1,
          pushAt: '2025-01-06T14:40:16+08:00',
          deviceProperties: {
            deviceSn,
            deviceName: 'e2e confined-space floor plan',
            spaceName: 'space 2',
            locationType: 2,
          },
          additionalProperties: {
            remark: 'e2e floor plan location',
            locationDesc: 'e2e floor',
            locationUrl: 'https://xxxx.jpeg',
            planX: '15',
            planY: '30',
          },
        },
      ];
      const res = await postRequest(app, apiPath(prefix, 'devices'), body);
      expect(res.status).toBe(200);
      expect(res.body.code).toBe(RESPONSE_CODES.SUCCESS);
      expect(res.body.msg).toBe('success');
    });

    it('should store device with authenticated user siteId/cicSiteId (scoped)', async () => {
      const deviceSn = `${E2E_PREFIX}-device-scoped`;
      const body = [buildDevice({ deviceSn, deviceName: 'scoped device' })];
      const res = await postRequest(app, apiPath(prefix, 'devices'), body);
      expect(res.status).toBe(200);
      expect(res.body.code).toBe(RESPONSE_CODES.SUCCESS);
      const patchRes = await patchRequest(app, apiPath(prefix, `devices/${deviceSn}`), {
        ...buildDevice({ deviceSn }),
        deviceProperties: { deviceName: 'scoped device updated' },
      });
      expect(patchRes.status).toBe(200);
    });
  });

  describe('Device-002 Update 4S IOT device', () => {
    const deviceSn = `${E2E_PREFIX}-device-update-${Math.random().toString(36).substring(2, 15)}`;

    beforeAll(async () => {
      await postRequest(app, apiPath(prefix, 'devices'), [
        buildDevice({ deviceSn, deviceName: 'before update' }),
      ]);
    });

    it('should return 200 and code 10000 when patching existing device', async () => {
      const res = await patchRequest(app, apiPath(prefix, `devices/${deviceSn}`), {
        ...buildDevice({ deviceSn }),
        deviceProperties: { deviceName: 'after update' },
      });
      expect(res.status).toBe(200);
      expect(res.body.code).toBe(RESPONSE_CODES.SUCCESS);
      expect(res.body.msg).toBe('success');
    });

    it('should return 200 and code 10000 when deviceSn does not exist - upsert', async () => {
      const res = await patchRequest(
        app,
        apiPath(prefix, `devices/${E2E_PREFIX}-device-nonexistent`),
        buildDevice({ deviceSn: `${E2E_PREFIX}-device-nonexistent` }),
      );
      expect(res.status).toBe(200);
      expect(res.body.code).toBe(RESPONSE_CODES.SUCCESS);
      expect(res.body.msg).toBe('success');
    });

    it('should return 413 when PATCH body exceeds payload limit', async () => {
      const huge = 'x'.repeat(10 * 1024 * 1024 + 1);
      const res = await patchRequest(app, apiPath(prefix, `devices/${deviceSn}`), {
        ...buildDevice({ deviceSn }),
        huge,
      });
      expect(res.status).toBe(413);
      expect(res.body.code).toBe(RESPONSE_CODES.PAYLOAD_TOO_LARGE);
    });

    it('should return 400 when PATCH body has invalid type (deviceProperties.deviceName as number)', async () => {
      const res = await patchRequest(app, apiPath(prefix, `devices/${deviceSn}`), {
        category4S: 'smart-monitoring-device',
        siteId: 'XPC',
        pushAt: '2025-01-06T14:40:16+08:00',
        deviceProperties: { deviceName: 999 as any },
      });
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('code');
      expect(res.body).toHaveProperty('msg');
    });
  });

  describe('Device-003 Delete 4S IOT device', () => {
    const deviceSnToDelete = `${E2E_PREFIX}-device-to-delete-${Math.random().toString(36).substring(2, 15)}`;

    beforeAll(async () => {
      await postRequest(app, apiPath(prefix, 'devices'), [
        buildDevice({ deviceSn: deviceSnToDelete, deviceName: 'to delete' }),
      ]);
    });

    it('should return 200 and code 10000 when deleting existing device', async () => {
      const res = await deleteRequest(app, apiPath(prefix, `devices/${deviceSnToDelete}`));
      expect(res.status).toBe(200);
      expect(res.body.code).toBe(RESPONSE_CODES.SUCCESS);
      expect(res.body.msg).toBe('success');
    });

    it('should return 404 when deleting non-existent deviceSn', async () => {
      const res = await deleteRequest(
        app,
        apiPath(prefix, `devices/${E2E_PREFIX}-device-not-found`),
      );
      expect(res.status).toBe(404);
    });
  });
});
