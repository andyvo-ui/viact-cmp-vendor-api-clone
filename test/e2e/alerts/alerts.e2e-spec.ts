import { INestApplication } from '@nestjs/common';
import { createE2eApp, getApiPrefix } from '../helpers/app.e2e-helper';
import {
  postRequest,
  patchRequest,
  apiPath,
} from '../helpers/http.e2e-helper';
import { cleanupE2eData } from '../helpers/cleanup-e2e';
import request from 'supertest';
import { RESPONSE_CODES } from '../../../src/common/constants/response-codes.constant';
import {
  CATEGORY_4S,
  CATEGORY_4S_IOT_DEVICE,
  CATEGORY_4S_SOFTWARE,
} from '../../../src/common/constants/category4s.constant';

const E2E_PREFIX = 'e2e-test';

/**
 * Alert payload per category4S per api-examples/alert.examples. Each category uses the same PushAlertDto shape with category-specific alertType/alertMessage.
 */
function buildAlertPayloadByCategory(
  category4S: string,
  alertId: string,
  deviceSn: string,
): Record<string, unknown> {
  const base = {
    category4S,
    siteId: 'XPC',
    cicSiteId: 1,
    deviceSn,
    pushAt: '2025-01-06T14:40:16+08:00',
    alertProperties: {
      alertId,
      alertStatus: 0,
      alertLevel: 0,
      alertTime: '2025-01-06T14:40:16+08:00',
      alertMessage: {
        'en-HK': `e2e alert ${category4S}`,
        'zh-HK': `e2e 警報 ${category4S}`,
        'zh-CN': `e2e 警报 ${category4S}`,
      },
    },
    additionalProperties: {
      notifyRecipient: { name: 'Mike', phone: '65460369' },
      triggerPersonnel: { id: 'W1001', name: 'Iris' },
    },
  };
  switch (category4S) {
    case 'smart-monitoring-device':
      return {
        ...base,
        alertProperties: {
          ...base.alertProperties,
          alertType: 'abnormal-body-temperature',
          alertNum: 40,
        },
        additionalProperties: { ...base.additionalProperties, imageUrl: 'https://example.com/e2e.jpeg' },
      };
    case 'ai-monitoring':
      return {
        ...base,
        alertProperties: {
          ...base.alertProperties,
          alertType: 'smoking-behaviour',
          alertLevel: 1,
        },
        additionalProperties: {
          ...base.additionalProperties,
          imageUrl: 'https://xxxx.jpeg',
          notifyRecipient: { StaffID: '5743763', name: 'Mike', phone: '65460369' },
        },
      };
    case 'confined-space':
      return {
        ...base,
        alertProperties: {
          ...base.alertProperties,
          alertType: 'humidity',
          alertNum: 296,
        },
        additionalProperties: { notifyRecipient: { StaffID: '5743763', name: 'Mike', phone: '65460369' } },
      };
    case 'lock-key':
      return {
        ...base,
        alertProperties: {
          ...base.alertProperties,
          alertType: 'low-battery',
        },
        additionalProperties: { notifyRecipient: { StaffID: '5743763', name: 'Mike', phone: '65460369' } },
      };
    case 'scaffold-coupler':
      return {
        ...base,
        alertProperties: {
          ...base.alertProperties,
          alertType: '1',
        },
        additionalProperties: { notifyRecipient: { StaffID: '5743763', name: 'Mike', phone: '65460369' } },
      };
    case 'e-permit':
      return {
        ...base,
        alertProperties: {
          ...base.alertProperties,
          alertType: '1',
          alertMessage: {
            'en-HK': 'E-Permit expiring soon',
            'zh-HK': '電子許可證即將到期',
            'zh-CN': '电子许可证即将到期',
          },
        },
        additionalProperties: { notifyRecipient: { StaffID: '5743763', name: 'Mike', phone: '65460369' } },
      };
    case 'mobile-plant-operation':
      return {
        ...base,
        alertProperties: {
          ...base.alertProperties,
          alertType: '1',
          alertLevel: 1,
          alertMessage: {
            'en-HK': 'Too close distance warning',
            'zh-HK': '距離過近警告',
            'zh-CN': '距离过近警告',
          },
        },
        additionalProperties: {
          imageUrl: 'https://example.com/alert-image.jpeg',
          notifyRecipient: { StaffID: '5743763', name: 'Mike', phone: '65460369' },
          triggerPersonnel: { id: 'W1001', name: 'Jack' },
        },
      };
    case 'tower-crane':
      return {
        ...base,
        alertProperties: {
          ...base.alertProperties,
          alertType: '1',
          alertMessage: {
            'en-HK': 'There are people in the lifting range',
            'zh-HK': '起重範圍內有人員',
            'zh-CN': '起重范围内有人员',
          },
        },
        additionalProperties: {
          imageUrl: 'https://xxxx.jpeg',
          notifyRecipient: { StaffID: '5743763', name: 'Mike', phone: '65460369' },
          triggerPersonnel: { id: 'W1001', name: 'Jack' },
        },
      };
    case 'mewp':
      return {
        ...base,
        alertProperties: {
          ...base.alertProperties,
          alertType: '1',
          alertMessage: {
            'en-HK': 'MEWP alert',
            'zh-HK': '移動式升降工作平台警報',
            'zh-CN': '移动式升降工作平台警报',
          },
        },
        additionalProperties: { notifyRecipient: { StaffID: '5743763', name: 'Mike', phone: '65460369' } },
      };
    case 'digitalised-tracking-system':
      return {
        ...base,
        alertProperties: {
          ...base.alertProperties,
          alertType: '1',
          alertMessage: {
            'en-HK': 'Digital tracking alert',
            'zh-HK': '數碼追蹤警報',
            'zh-CN': '数码追踪警报',
          },
        },
        additionalProperties: { notifyRecipient: { StaffID: '5743763', name: 'Mike', phone: '65460369' } },
      };
    case 'others':
      return {
        ...base,
        alertProperties: {
          ...base.alertProperties,
          alertType: 'generic',
          alertMessage: {
            'en-HK': 'Alert detected',
            'zh-HK': '偵測到警報',
            'zh-CN': '检测到警报',
          },
        },
        additionalProperties: { ...base.additionalProperties },
      };
    default:
      return {
        ...base,
        alertProperties: { ...base.alertProperties, alertType: 'generic' },
        additionalProperties: base.additionalProperties,
      };
  }
}

/** Minimal device payload for creating a device of the given category so alerts can reference it. */
function buildDevicePayloadForAlertCategory(
  category4S: string,
  deviceSn: string,
): Record<string, unknown> {
  const base = {
    siteId: 'XPC',
    cicSiteId: 1,
    pushAt: '2025-01-06T14:40:16+08:00',
    category4S,
  };
  const name = `e2e alert ${category4S}`;
  switch (category4S) {
    case 'smart-monitoring-device':
      return {
        ...base,
        deviceProperties: { deviceSn, deviceName: name },
        worker: { workerId: '30054722', workerName: 'tom', phone: '65460363' },
        additionalProperties: { remark: 'e2e' },
      };
    case 'ai-monitoring':
      return {
        ...base,
        deviceProperties: { deviceSn, deviceName: name },
        machineProperties: { machineType: '182', machineId: '139209320' },
        additionalProperties: { remark: 'e2e', streamUrl: 'https://xxxx.flv', locationDesc: 'e2e' },
      };
    case 'confined-space':
      return {
        ...base,
        deviceProperties: { deviceSn, deviceName: name, spaceName: 'space 1', locationType: 1 },
        additionalProperties: { remark: 'e2e', locationDesc: 'e2e', planX: '15', planY: '30' },
      };
    case 'lock-key':
      return {
        ...base,
        deviceProperties: { deviceSn, deviceName: name, lockType: 2, blnState: 1, locationType: 1 },
        additionalProperties: { remark: 'e2e', planX: '15', planY: '30', longitude: '114.17722', latitude: '22.31918' },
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
        additionalProperties: { remark: 'e2e' },
      };
    case 'e-permit':
      return {
        ...base,
        epermitProperties: {
          epermitId: `e2e-${deviceSn}`,
          epermitName: `e2e e-permit ${deviceSn}`,
          epermitUrl: 'https://xxxxx.pdf',
          epermitStatus: 1,
          expirationTime: '2025-01-10T00:00:01+08:00',
          createTime: '2025-05-16T09:00:01+08:00',
        },
      };
    case 'tower-crane':
      return {
        ...base,
        deviceProperties: { deviceSn, deviceName: name },
        machineProperties: { machineType: '182', machineId: '139209320' },
        additionalProperties: { remark: 'e2e', streamUrl: 'https://xxxx.flv' },
      };
    case 'mobile-plant-operation':
      return {
        ...base,
        deviceProperties: { deviceSn, deviceName: name },
        machineProperties: { machineType: '182', machineId: '139209320' },
        additionalProperties: { remark: 'e2e', streamUrl: 'https://xxxx.flv' },
      };
    case 'mewp':
      return {
        ...base,
        deviceProperties: { deviceSn, deviceName: name },
        additionalProperties: { remark: 'e2e' },
      };
    case 'others':
      return {
        ...base,
        deviceProperties: { deviceSn, deviceName: name },
      };
    case 'digitalised-tracking-system':
      return {
        ...base,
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
        },
        additionalProperties: { remark: 'e2e' },
      };
    default:
      return { ...base, deviceProperties: { deviceSn, deviceName: name } };
  }
}

function getDeviceSnForAlertCategory(category4S: string): string {
  return `${E2E_PREFIX}-alert-device-${category4S}`;
}

/** Minimal software payload for CATEGORY_4S_SOFTWARE (e-permit, digitalised-tracking-system, vr-training) for e2e. */
function buildSoftwarePayloadForCategory(deviceSn: string, category4S: string): Record<string, unknown>[] {
  const siteId = 'XPC';
  const cicSiteId = 1;
  switch (category4S) {
    case CATEGORY_4S_SOFTWARE.E_PERMIT:
      return [
        {
          siteId,
          cicSiteId,
          epermitProperties: {
            epermitId: deviceSn,
            epermitName: 'e2e e-permit',
            epermitUrl: 'https://example.com/e2e-permit.pdf',
            epermitStatus: 1,
            expirationTime: '2025-01-10T00:00:01+08:00',
            createTime: '2025-05-16T09:00:01+08:00',
          },
        },
      ];
    case CATEGORY_4S_SOFTWARE.DIGITALISED_TRACKING_SYSTEM:
      return [
        {
          siteId,
          cicSiteId,
          plantToolProperties: {
            deviceSn: deviceSn,
            deviceStatus: 1,
            machineId: '1504855704',
            machineType: 145,
            type: 1,
            operators: 'zhangsan,lisi',
            entryDate: '2025-05-16',
            departureDate: '2026-05-16',
            checkStatus: 1,
            imageUrl: 'https://example.com/e2e.jpeg',
            model: 'DGA402',
            safeLoad: '27.82T',
            brand: 'Makita',
            voltage: 2,
            manufacturer: 'test manufacturer',
            certificateNumber: 'c0001',
            certificateStartDate: '2025-10-08',
            certificateEndDate: '2026-10-08',
            certificateStatus: 0,
            inspectorId: 4839480343,
            inspectorName: 'kris',
            manufactureDate: '2025-04-08',
            creator: 'kris',
            createTime: '2025-05-16T09:00:01+08:00',
          },
        },
      ];
    case CATEGORY_4S_SOFTWARE.VR_TRAINING:
      return [
        {
          siteId,
          cicSiteId,
          trainingRecordProperties: {
            trainingId: `${E2E_PREFIX}-vr-001`,
            trainingType: 2,
            trainingName: 'e2e process 1',
            disclosingParty: 'roman',
            disclosingRecipient: ['Jack', 'Iris', 'Micky'],
          },
        },
      ];
    default:
      return [];
  }
}

function buildAlert(overrides: { alertId?: string; deviceSn?: string; category4S?: string } = {}) {
  const category4S = overrides.category4S ?? 'smart-monitoring-device';
  return {
    category4S,
    siteId: 'XPC',
    cicSiteId: 1,
    deviceSn: overrides.deviceSn ?? getDeviceSnForAlertCategory(category4S),
    pushAt: '2025-01-06T14:40:16+08:00',
    alertProperties: {
      alertId: overrides.alertId ?? `${E2E_PREFIX}-alert-001`,
      alertStatus: 0,
      alertType: 'abnormal-body-temperature',
      alertLevel: 0,
      alertMessage: {
        'en-HK': 'Abnormal body temperature',
        'zh-HK': '異常體溫',
        'zh-CN': '异常体温',
      },
      alertTime: '2025-01-06T14:40:16+08:00',
      alertNum: 40,
    },
    additionalProperties: {
      imageUrl: 'https://example.com/e2e.jpeg',
      notifyRecipient: { name: 'Mike', phone: '65460369' },
      triggerPersonnel: { id: 'W1001', name: 'Iris' },
    },
  };
}

describe('Alerts (CIC v0.12) E2E', () => {
  let app: INestApplication;
  const prefix = getApiPrefix();
  let createdCmpAlertId: string;
  let alertIdForMedias: string | undefined;

  beforeAll(async () => {
    app = await createE2eApp();
    // Create one device per category4S so alerts can reference them (required for alert APIs).
    for (const category4S of Object.values(CATEGORY_4S_IOT_DEVICE)) {
      const deviceSn = getDeviceSnForAlertCategory(category4S);
      const payload = buildDevicePayloadForAlertCategory(category4S, deviceSn);
      const deviceRes = await postRequest(app, apiPath(prefix, 'devices'), [payload]);
      expect(deviceRes.status).toBe(200);
      expect(deviceRes.body?.code).toBe(RESPONSE_CODES.SUCCESS);
    }
    // Add mock software data for CATEGORY_4S_SOFTWARE (e-permit, digitalised-tracking-system, vr-training).
    for (const category4S of Object.values(CATEGORY_4S_SOFTWARE)) {
      if (category4S === CATEGORY_4S.VR_TRAINING) continue;
      const deviceSn = getDeviceSnForAlertCategory(category4S);
      const items = buildSoftwarePayloadForCategory(deviceSn, category4S);
      if (items.length === 0) continue;
      const softwareRes = await postRequest(
        app,
        apiPath(prefix, `software/${category4S}`),
        items,
      );
      expect(softwareRes.status).toBe(200);
      expect(softwareRes.body?.code).toBe(RESPONSE_CODES.SUCCESS);
    }
  });

  afterAll(async () => {
    try {
      if (app) await cleanupE2eData(app);
    } finally {
      if (app) await app.close();
    }
  });

  describe('Alert-001 Add alert info by event trigger', () => {
    it('should return 200 and code 10000 with alertIds when posting one valid alert', async () => {
      const body = [buildAlert({ alertId: `${E2E_PREFIX}-alert-single-001-${Math.random().toString(36).substring(2, 15)}`})];
      const res = await postRequest(app, apiPath(prefix, 'alerts'), body);
      expect(res.status).toBe(200);
      expect(res.body.code).toBe(RESPONSE_CODES.SUCCESS);
      expect(res.body.msg).toBe('success');
      expect(Array.isArray(res.body.alertIds)).toBe(true);
      expect(res.body.alertIds.length).toBe(1);
      createdCmpAlertId = res.body.alertIds[0];
      expect(createdCmpAlertId).toContain('SM');
    });

    it('should return 200 and code 10000 with alertIds when posting 25 alerts (bulk)', async () => {
      const body = Array.from({ length: 25 }, (_, i) =>
        buildAlert({
          alertId: `${E2E_PREFIX}-alert-bulk-${String(i + 1).padStart(3, '0')}`,
        }),
      );
      const res = await postRequest(app, apiPath(prefix, 'alerts'), body);
      expect(res.status).toBe(200);
      expect(res.body.code).toBe(RESPONSE_CODES.SUCCESS);
      expect(res.body.msg).toBe('success');
      expect(Array.isArray(res.body.alertIds)).toBe(true);
      expect(res.body.alertIds.length).toBe(25);
    });

    it('should return 400 when body is not an array', async () => {
      const res = await postRequest(app, apiPath(prefix, 'alerts'), buildAlert({ alertId: `${E2E_PREFIX}-alert-not-array` }));
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('code');
      expect(res.body).toHaveProperty('msg');
    });

    it('should return 400 when required fields are missing', async () => {
      const res = await postRequest(app, apiPath(prefix, 'alerts'), [
        { category4S: 'smart-monitoring-device' },
      ]);
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('code');
    });

    it('should return 400 when category4S is invalid', async () => {
      const body = [buildAlert({ alertId: `${E2E_PREFIX}-alert-invalid-category` })];
      (body[0] as any).category4S = 'invalid-category';
      const res = await postRequest(app, apiPath(prefix, 'alerts'), body);
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('code');
    });

    it('should return 401 when Authorization header is missing', async () => {
      const body = [buildAlert({ alertId: `${E2E_PREFIX}-alert-no-auth` })];
      const res = await request(app.getHttpServer())
        .post(apiPath(prefix, 'alerts'))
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
      const body = [{ ...buildAlert({ alertId: `${E2E_PREFIX}-alert-413` }), huge }];
      const res = await postRequest(app, apiPath(prefix, 'alerts'), body);
      expect(res.status).toBe(413);
      expect(res.body.code).toBe(RESPONSE_CODES.PAYLOAD_TOO_LARGE);
    });

    it('should return alertIds scoped to authenticated user site (siteId/cicSiteId)', async () => {
      const body = [buildAlert({ alertId: `${E2E_PREFIX}-alert-scoped` })];
      const res = await postRequest(app, apiPath(prefix, 'alerts'), body);
      expect(res.status).toBe(200);
      expect(res.body.code).toBe(RESPONSE_CODES.SUCCESS);
      expect(res.body.alertIds.length).toBe(1);
    });

    it('when alertId is already in format SM.alert-001 should return alertIds item SM.SM.alert-001 and store alertId SM.alert-001 in db', async () => {
      let cmpAlertId = `SM.alert-${Math.random().toString(36).substring(2, 15)}`;
      const body = [buildAlert({ alertId: cmpAlertId })];
      const res = await postRequest(app, apiPath(prefix, 'alerts'), body);
      expect(res.status).toBe(200);
      expect(res.body.code).toBe(RESPONSE_CODES.SUCCESS);
      expect(res.body.alertIds).toHaveLength(1);
      expect(res.body.alertIds[0]).toBe(`SM.${cmpAlertId}`);
      const patchRes = await patchRequest(
        app,
        apiPath(prefix, `alerts/SM.${cmpAlertId}`),
        {
          ...buildAlert(),
          alertProperties: {
            ...buildAlert().alertProperties,
            alertId: `SM.${cmpAlertId}`,
            alertStatus: 1,
          },
          category4S: 'smart-monitoring-device',
          siteId: 'XPC',
          cicSiteId: 1,
          deviceSn: getDeviceSnForAlertCategory('smart-monitoring-device'),
        },
      );
      expect(patchRes.status).toBe(200);
      expect(patchRes.body.code).toBe(RESPONSE_CODES.SUCCESS);
    });

    for (const category4S of Object.values(CATEGORY_4S)) {
      if (category4S === CATEGORY_4S.VR_TRAINING) continue;

      it(`should accept payload for category4S=${category4S} and return 200`, async () => {
        const deviceSn = getDeviceSnForAlertCategory(category4S);
        const alertId = `${E2E_PREFIX}-alert-per-cat-${category4S}-${Math.random().toString(36).substring(2, 15)}`;
        const body = [buildAlertPayloadByCategory(category4S, alertId, deviceSn)];
        const res = await postRequest(app, apiPath(prefix, 'alerts'), body);
        expect(res.status).toBe(200);
        expect(res.body?.code).toBe(RESPONSE_CODES.SUCCESS);
        expect(Array.isArray(res.body?.alertIds)).toBe(true);
        expect(res.body.alertIds.length).toBe(1);
      });
    }
  });

  describe('Alert-002 Update alert info by event trigger', () => {
    beforeAll(async () => {
      const createRes = await postRequest(app, apiPath(prefix, 'alerts'), [
        buildAlert({ alertId: `${E2E_PREFIX}-alert-for-patch-${Math.random().toString(36).substring(2, 15)}`, category4S: 'smart-monitoring-device' }),
      ]);
      if (createRes.status === 200 && createRes.body.alertIds?.length) {
        createdCmpAlertId = createRes.body.alertIds[0];
      }
    });

    it('should return 200 and code 10000 when patching existing alert by alertId', async () => {
      if (!createdCmpAlertId) return;
      const res = await patchRequest(
        app,
        apiPath(prefix, `alerts/${createdCmpAlertId}`),
        {
          ...buildAlert(),
          alertProperties: {
            ...buildAlert().alertProperties,
            alertId: createdCmpAlertId,
            alertStatus: 1,
          },
          category4S: 'smart-monitoring-device',
          siteId: 'XPC',
          cicSiteId: 1,
          deviceSn: getDeviceSnForAlertCategory('smart-monitoring-device'),
        },
      );
      expect(res.status).toBe(200);
      expect(res.body.code).toBe(RESPONSE_CODES.SUCCESS);
      expect(res.body.msg).toBe('success');
    });

    it('should return 404 when alertId does not exist', async () => {
      const res = await patchRequest(
        app,
        apiPath(prefix, `alerts/${E2E_PREFIX}-alert-nonexistent-99999`),
        {
          ...buildAlert({ alertId: `${E2E_PREFIX}-alert-404-body` }),
          category4S: 'smart-monitoring-device',
          siteId: 'XPC',
          deviceSn: getDeviceSnForAlertCategory('smart-monitoring-device'),
        },
      );
      expect(res.status).toBe(404);
      expect(res.body).toHaveProperty('code');
    });

    it('should return 200 when updating by alertId without prefix (e.g. alert-001) if alert exists', async () => {
      const alertIdNoPrefix = `${E2E_PREFIX}-alert-no-prefix-001`;
      const createRes = await postRequest(app, apiPath(prefix, 'alerts'), [
        buildAlert({ alertId: alertIdNoPrefix, category4S: 'smart-monitoring-device' }),
      ]);
      expect(createRes.status).toBe(200);
      expect(createRes.body.alertIds?.length).toBeGreaterThan(0);
      const res = await patchRequest(
        app,
        apiPath(prefix, `alerts/${alertIdNoPrefix}`),
        {
          ...buildAlert({ alertId: alertIdNoPrefix }),
          alertProperties: {
            ...buildAlert().alertProperties,
            alertId: alertIdNoPrefix,
            alertStatus: 1,
          },
          category4S: 'smart-monitoring-device',
          siteId: 'XPC',
          cicSiteId: 1,
          deviceSn: getDeviceSnForAlertCategory('smart-monitoring-device'),
        },
      );
      expect(res.status).toBe(200);
      expect(res.body.code).toBe(RESPONSE_CODES.SUCCESS);
    });

    it('should return 413 when PATCH body exceeds payload limit', async () => {
      if (!createdCmpAlertId) return;
      const huge = 'x'.repeat(10 * 1024 * 1024 + 1);
      const res = await patchRequest(
        app,
        apiPath(prefix, `alerts/${createdCmpAlertId}`),
        {
          ...buildAlert({ alertId: `${E2E_PREFIX}-alert-patch-413` }),
          category4S: 'smart-monitoring-device',
          siteId: 'XPC',
          deviceSn: getDeviceSnForAlertCategory('smart-monitoring-device'),
          huge,
        },
      );
      expect(res.status).toBe(413);
      expect(res.body.code).toBe(RESPONSE_CODES.PAYLOAD_TOO_LARGE);
    });
  });

  describe('Alert-003 Push alert media', () => {
    beforeAll(async () => {
      const createRes = await postRequest(app, apiPath(prefix, 'alerts'), [
        buildAlert({ alertId: `${E2E_PREFIX}-alert-media` }),
      ]);
      if (createRes.status === 200 && createRes.body.alertIds?.length) {
        alertIdForMedias = createRes.body.alertIds[0];
      }
    });

    it('should return 200 and code 10000 when posting alert medias', async () => {
      if (!alertIdForMedias) return;
      const body = [
        {
          alertId: alertIdForMedias,
          pushAt: '2025-01-01T19:00:02+08:00',
          videoUrl: 'https://example.com/e2e-alert-video.mp4',
        },
      ];
      const res = await postRequest(app, apiPath(prefix, 'alerts/medias'), body);
      expect(res.status).toBe(200);
      expect(res.body.code).toBe(RESPONSE_CODES.SUCCESS);
      expect(res.body.msg).toBe('success');
    });

    it('should return 413 when POST medias body exceeds payload limit', async () => {
      if (!alertIdForMedias) return;
      const huge = 'x'.repeat(10 * 1024 * 1024 + 1);
      const body = [
        {
          alertId: alertIdForMedias,
          pushAt: '2025-01-01T19:00:02+08:00',
          videoUrl: 'https://example.com/video.mp4',
          huge,
        },
      ];
      const res = await postRequest(app, apiPath(prefix, 'alerts/medias'), body);
      expect(res.status).toBe(413);
      expect(res.body.code).toBe(RESPONSE_CODES.PAYLOAD_TOO_LARGE);
    });

    it('should return 400 when posting alert medias with duplicated cmpAlertIds', async () => {
      if (!alertIdForMedias) return;
      const body = [
        {
          alertId: alertIdForMedias,
          pushAt: '2025-01-01T19:00:02+08:00',
          videoUrl: 'https://example.com/e2e-alert-video.mp4',
        },
        {
          alertId: alertIdForMedias,
          pushAt: '2025-01-01T19:00:02+08:00',
          videoUrl: 'https://example.com/e2e-alert-video2.mp4',
        },
      ];
      const res = await postRequest(app, apiPath(prefix, 'alerts/medias'), body);
      expect(res.status).toBe(400);
      const resBody = typeof res.body === 'string' ? JSON.parse(res.body) : res.body;
      expect(resBody).toHaveProperty('code');
      expect(resBody.code).toBe(RESPONSE_CODES.INVALID_PARAMETERS);
      const errorMsg = resBody.msg ?? resBody.message ?? '';
      expect(String(errorMsg)).toContain('Duplicate cmpAlertIds');
    });

    it('should return error when posting alert medias with cmpAlertId that cannot be parsed to category4S', async () => {
      const body = [
        {
          alertId: 'XX.alert-001',
          pushAt: '2025-01-01T19:00:02+08:00',
          videoUrl: 'https://example.com/e2e-alert-video.mp4',
        },
      ];
      const res = await postRequest(app, apiPath(prefix, 'alerts/medias'), body);

      expect(res.status).toBe(200);
      expect(res.body.code).toBe(RESPONSE_CODES.SUCCESS);
      expect(Array.isArray(res.body.failures)).toBe(true);
      expect(res.body.failures.length).toBeGreaterThan(0);
      expect(res.body.failures.some((f: string) => f.includes('Unsupported category4S') || f.includes('XX'))).toBe(true);
    });
  });
});
