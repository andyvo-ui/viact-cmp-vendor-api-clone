import { INestApplication } from '@nestjs/common';
import { createE2eApp, getApiPrefix } from '../helpers/app.e2e-helper';
import {
  postRequest,
  patchRequest,
  deleteRequest,
  apiPath,
} from '../helpers/http.e2e-helper';
import { cleanupE2eData } from '../helpers/cleanup-e2e';
import request from 'supertest';
import { RESPONSE_CODES } from '../../../src/common/constants/response-codes.constant';
import {
  CATEGORY_4S_SOFTWARE,
} from '../../../src/common/constants/category4s.constant';

const E2E_PREFIX = 'e2e-test';

function buildSoftwareItemsForCategory(
  category4S: string,
  id: string,
  overrides?: Partial<Record<string, unknown>>,
): Record<string, unknown>[] {
  const base = { siteId: 'XPC', cicSiteId: 1 };
  switch (category4S) {
    case CATEGORY_4S_SOFTWARE.E_PERMIT:
      return [
        {
          ...base,
          epermitProperties: {
            epermitId: id,
            epermitName: `e2e e-permit ${id}`,
            epermitUrl: 'https://example.com/e2e-permit.pdf',
            epermitStatus: 1,
            expirationTime: '2025-01-10T00:00:01+08:00',
            createTime: '2025-05-16T09:00:01+08:00',
          },
          ...overrides,
        },
      ];
    case CATEGORY_4S_SOFTWARE.DIGITALISED_TRACKING_SYSTEM:
      return [
        {
          ...base,
          plantToolProperties: {
            deviceSn: id,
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
          ...overrides,
        },
      ];
    case CATEGORY_4S_SOFTWARE.VR_TRAINING:
      return [
        {
          ...base,
          trainingRecordProperties: {
            trainingId: id,
            trainingType: 1,
            trainingName: 'e2e Safety Training',
            disclosingParty: 'Company A',
            disclosingRecipient: ['John', 'Doe'],
          },
          ...overrides,
        },
      ];
    default:
      return [];
  }
}

function buildSoftwareItemsMinimalForCategory(
  category4S: string,
  id: string,
): Record<string, unknown>[] {
  const base = { siteId: 'XPC', cicSiteId: 1 };
  switch (category4S) {
    case CATEGORY_4S_SOFTWARE.E_PERMIT:
      return [
        {
          ...base,
          epermitProperties: {
            epermitId: id,
            epermitName: `e2e e-permit ${id}`,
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
          ...base,
          plantToolProperties: {
            deviceSn: id,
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
          ...base,
          trainingRecordProperties: {
            trainingId: id,
            trainingType: 1,
            trainingName: 'e2e Safety Training',
            disclosingParty: 'Company A',
            disclosingRecipient: ['John', 'Doe'],
          },
        },
      ];
    default:
      return [];
  }
}

function buildUpdatePayloadForCategory(
  category4S: string,
  overrides?: Record<string, unknown>,
): Record<string, unknown> {
  const base = { siteId: 'XPC', cicSiteId: 1 };
  switch (category4S) {
    case CATEGORY_4S_SOFTWARE.E_PERMIT:
      return {
        ...base,
        epermitProperties: {
          epermitName: 'e2e e-permit updated',
          epermitUrl: 'https://example.com/e2e-permit-updated.pdf',
          epermitStatus: 2,
          expirationTime: '2025-02-10T00:00:01+08:00',
          createTime: '2025-05-16T10:00:01+08:00',
          ...(overrides?.epermitProperties as object),
        },
        ...overrides,
      };
    case CATEGORY_4S_SOFTWARE.DIGITALISED_TRACKING_SYSTEM:
      return {
        ...base,
        plantToolProperties: {
          deviceStatus: 2,
          operators: 'updated,lisi',
          ...(overrides?.plantToolProperties as object),
        },
        ...overrides,
      };
    case CATEGORY_4S_SOFTWARE.VR_TRAINING:
      return {
        ...base,
        trainingRecordProperties: {
          trainingName: 'e2e Safety Training Updated',
          disclosingParty: 'Company B',
          disclosingRecipient: ['Jane', 'Doe'],
          ...(overrides?.trainingRecordProperties as object),
        },
        ...overrides,
      };
    default:
      return { ...base, ...overrides };
  }
}

function buildUpdatePayloadMinimalForCategory(
  category4S: string,
): Record<string, unknown> {
  const base = { siteId: 'XPC', cicSiteId: 1 };
  switch (category4S) {
    case CATEGORY_4S_SOFTWARE.E_PERMIT:
      return {
        ...base,
        epermitProperties: { epermitName: 'e2e e-permit minimal update' },
      };
    case CATEGORY_4S_SOFTWARE.DIGITALISED_TRACKING_SYSTEM:
      return {
        ...base,
        plantToolProperties: { deviceStatus: 2 },
      };
    case CATEGORY_4S_SOFTWARE.VR_TRAINING:
      return {
        ...base,
        trainingRecordProperties: {
          trainingName: 'e2e minimal update',
          trainingType: 1,
          disclosingParty: 'Company A',
          disclosingRecipient: ['John', 'Doe'],
        },
      };
    default:
      return base;
  }
}

describe('Software (CIC v0.12) E2E', () => {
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

  describe('Software-001 Add software related data', () => {
    it('should return 200 and code 10000 when posting one valid E-Permit software item', async () => {
      const epermitId = `${E2E_PREFIX}-epermit-001`;
      const body = buildSoftwareItemsForCategory(
        CATEGORY_4S_SOFTWARE.E_PERMIT,
        epermitId,
      );
      const res = await postRequest(app, apiPath(prefix, 'software/e-permit'), body);
      expect(res.status).toBe(200);
      expect(res.body.code).toBe(RESPONSE_CODES.SUCCESS);
      expect(res.body.msg).toBe('success');
    });

    it('should return 200 and code 10000 when posting one valid Digitalised Tracking System software item', async () => {
      const deviceSn = `${E2E_PREFIX}-dt-001`;
      const body = buildSoftwareItemsForCategory(
        CATEGORY_4S_SOFTWARE.DIGITALISED_TRACKING_SYSTEM,
        deviceSn,
      );
      const res = await postRequest(
        app,
        apiPath(prefix, 'software/digitalised-tracking-system'),
        body,
      );
      expect(res.status).toBe(200);
      expect(res.body.code).toBe(RESPONSE_CODES.SUCCESS);
      expect(res.body.msg).toBe('success');
    });

    it('should return 200 and code 10000 when posting one valid VR Training software item', async () => {
      const trainingId = `${E2E_PREFIX}-vr-001`;
      const body = buildSoftwareItemsForCategory(
        CATEGORY_4S_SOFTWARE.VR_TRAINING,
        trainingId,
      );
      const res = await postRequest(app, apiPath(prefix, 'software/vr-training'), body);
      expect(res.status).toBe(200);
      expect(res.body.code).toBe(RESPONSE_CODES.SUCCESS);
      expect(res.body.msg).toBe('success');
    });

    it('should return 200 and code 10000 when posting 25 software items (bulk) for one category', async () => {
      const body = Array.from({ length: 25 }, (_, i) =>
        buildSoftwareItemsForCategory(
          CATEGORY_4S_SOFTWARE.E_PERMIT,
          `${E2E_PREFIX}-epermit-bulk-${String(i + 1).padStart(3, '0')}`,
        )[0],
      );
      const res = await postRequest(app, apiPath(prefix, 'software/e-permit'), body);
      expect(res.status).toBe(200);
      expect(res.body.code).toBe(RESPONSE_CODES.SUCCESS);
      expect(res.body.msg).toBe('success');
    });

    it('should return 200 and code 10000 when posting software item with minimal required fields only', async () => {
      for (const category4S of Object.values(CATEGORY_4S_SOFTWARE)) {
        const id = `${E2E_PREFIX}-minimal-${category4S.replace(/-/g, '_')}-${Date.now()}`;
        const body = buildSoftwareItemsMinimalForCategory(category4S, id);
        const res = await postRequest(
          app,
          apiPath(prefix, `software/${category4S}`),
          body,
        );
        expect(res.status).toBe(200);
        expect(res.body.code).toBe(RESPONSE_CODES.SUCCESS);
        expect(res.body.msg).toBe('success');
      }
    });

    it('should accept payloads for each CATEGORY_4S_SOFTWARE and return 200', async () => {
      for (const category4S of Object.values(CATEGORY_4S_SOFTWARE)) {
        const id = `${E2E_PREFIX}-cat-${category4S.replace(/-/g, '_')}-${Date.now()}`;
        const body = buildSoftwareItemsForCategory(category4S, id);
        const res = await postRequest(
          app,
          apiPath(prefix, `software/${category4S}`),
          body,
        );
        expect(res.status).toBe(200);
        expect(res.body.code).toBe(RESPONSE_CODES.SUCCESS);
        expect(res.body.msg).toBe('success');
      }
    });

    it('should return 400 when body is not an array', async () => {
      const body = buildSoftwareItemsForCategory(
        CATEGORY_4S_SOFTWARE.E_PERMIT,
        `${E2E_PREFIX}-not-array`,
      )[0];
      const res = await postRequest(app, apiPath(prefix, 'software/e-permit'), body);
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('code');
      expect(res.body).toHaveProperty('msg');
    });

    it('should return 400 when body is empty array', async () => {
      const res = await postRequest(app, apiPath(prefix, 'software/e-permit'), []);
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('code');
      expect(res.body).toHaveProperty('msg');
    });

    it('should return 400 when required fields are missing for e-permit', async () => {
      const res = await postRequest(app, apiPath(prefix, 'software/e-permit'), [
        { siteId: 'XPC', cicSiteId: 1 },
      ]);
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('code');
      expect(res.body).toHaveProperty('msg');
    });

    it('should return 400 when required fields are missing for digitalised-tracking-system', async () => {
      const res = await postRequest(
        app,
        apiPath(prefix, 'software/digitalised-tracking-system'),
        [{ siteId: 'XPC', cicSiteId: 1 }],
      );
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('code');
      expect(res.body).toHaveProperty('msg');
    });

    it('should return 400 when required fields are missing for vr-training', async () => {
      const res = await postRequest(app, apiPath(prefix, 'software/vr-training'), [
        { siteId: 'XPC', cicSiteId: 1 },
      ]);
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('code');
      expect(res.body).toHaveProperty('msg');
    });

    it('should return 400 when both siteId and cicSiteId are missing', async () => {
      const body = [
        {
          epermitProperties: {
            epermitId: `${E2E_PREFIX}-no-site`,
            epermitName: 'e2e e-permit',
            epermitUrl: 'https://example.com/e2e-permit.pdf',
            epermitStatus: 1,
            expirationTime: '2025-01-10T00:00:01+08:00',
            createTime: '2025-05-16T09:00:01+08:00',
          },
        },
      ];
      const res = await postRequest(app, apiPath(prefix, 'software/e-permit'), body);
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('code');
      expect(res.body).toHaveProperty('msg');
    });

    it('should return 400 when cicSiteId is invalid type (string instead of number)', async () => {
      const body = buildSoftwareItemsForCategory(
        CATEGORY_4S_SOFTWARE.E_PERMIT,
        `${E2E_PREFIX}-invalid-cic`,
      );
      delete (body[0] as Record<string, unknown>).siteId;
      (body[0] as Record<string, unknown>).cicSiteId = 'not-a-number' as unknown;
      const res = await postRequest(app, apiPath(prefix, 'software/e-permit'), body);
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('code');
      expect(res.body).toHaveProperty('msg');
    });

    it('should return 400 when epermitProperties.epermitStatus is invalid type (string instead of number)', async () => {
      const body = buildSoftwareItemsForCategory(
        CATEGORY_4S_SOFTWARE.E_PERMIT,
        `${E2E_PREFIX}-invalid-status`,
      );
      ((body[0] as Record<string, unknown>).epermitProperties as Record<string, unknown>).epermitStatus =
        'invalid' as unknown;
      const res = await postRequest(app, apiPath(prefix, 'software/e-permit'), body);
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('code');
      expect(res.body).toHaveProperty('msg');
    });

    it('should return 400 when plantToolProperties.deviceStatus is invalid type (string instead of number)', async () => {
      const body = buildSoftwareItemsForCategory(
        CATEGORY_4S_SOFTWARE.DIGITALISED_TRACKING_SYSTEM,
        `${E2E_PREFIX}-invalid-dt-status`,
      );
      ((body[0] as Record<string, unknown>).plantToolProperties as Record<string, unknown>).deviceStatus =
        'invalid' as unknown;
      const res = await postRequest(
        app,
        apiPath(prefix, 'software/digitalised-tracking-system'),
        body,
      );
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('code');
      expect(res.body).toHaveProperty('msg');
    });

    it('should return 400 when trainingRecordProperties.trainingType is invalid type (string instead of number)', async () => {
      const body = buildSoftwareItemsForCategory(
        CATEGORY_4S_SOFTWARE.VR_TRAINING,
        `${E2E_PREFIX}-invalid-vr-type`,
      );
      ((body[0] as Record<string, unknown>).trainingRecordProperties as Record<string, unknown>).trainingType =
        'invalid' as unknown;
      const res = await postRequest(app, apiPath(prefix, 'software/vr-training'), body);
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('code');
      expect(res.body).toHaveProperty('msg');
    });

    it('should return 400 when category4S path param is invalid', async () => {
      const body = buildSoftwareItemsForCategory(
        CATEGORY_4S_SOFTWARE.E_PERMIT,
        `${E2E_PREFIX}-invalid-cat`,
      );
      const res = await postRequest(app, apiPath(prefix, 'software/invalid-category'), body);
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('code');
      expect(res.body).toHaveProperty('msg');
    });

    it('should return 401 when Authorization header is missing', async () => {
      const body = buildSoftwareItemsForCategory(
        CATEGORY_4S_SOFTWARE.E_PERMIT,
        `${E2E_PREFIX}-no-auth`,
      );
      const res = await request(app.getHttpServer())
        .post(apiPath(prefix, 'software/e-permit'))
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
      const body = buildSoftwareItemsForCategory(
        CATEGORY_4S_SOFTWARE.E_PERMIT,
        `${E2E_PREFIX}-413`,
      );
      (body[0] as Record<string, unknown>).huge = huge;
      const res = await postRequest(app, apiPath(prefix, 'software/e-permit'), body);
      expect(res.status).toBe(413);
      expect(res.body.code).toBe(RESPONSE_CODES.PAYLOAD_TOO_LARGE);
    });
  });

  describe('Software-002 Update software related data', () => {
    const epermitId = `${E2E_PREFIX}-epermit-update`;
    const deviceSn = `${E2E_PREFIX}-dt-update`;
    const trainingId = `${E2E_PREFIX}-vr-update`;

    beforeAll(async () => {
      await postRequest(app, apiPath(prefix, 'software/e-permit'), [
        ...buildSoftwareItemsForCategory(CATEGORY_4S_SOFTWARE.E_PERMIT, epermitId),
      ]);
      await postRequest(
        app,
        apiPath(prefix, 'software/digitalised-tracking-system'),
        buildSoftwareItemsForCategory(
          CATEGORY_4S_SOFTWARE.DIGITALISED_TRACKING_SYSTEM,
          deviceSn,
        ),
      );
      await postRequest(app, apiPath(prefix, 'software/vr-training'), [
        ...buildSoftwareItemsForCategory(CATEGORY_4S_SOFTWARE.VR_TRAINING, trainingId),
      ]);
    });

    it('should return 200 and code 10000 when patching existing e-permit item', async () => {
      const body = buildUpdatePayloadForCategory(CATEGORY_4S_SOFTWARE.E_PERMIT);
      const res = await patchRequest(
        app,
        apiPath(prefix, `software/e-permit/${epermitId}`),
        body,
      );
      expect(res.status).toBe(200);
      expect(res.body.code).toBe(RESPONSE_CODES.SUCCESS);
      expect(res.body.msg).toBe('success');
    });

    it('should return 200 and code 10000 when patching existing digitalised-tracking-system device', async () => {
      const body = buildUpdatePayloadForCategory(
        CATEGORY_4S_SOFTWARE.DIGITALISED_TRACKING_SYSTEM,
      );
      const res = await patchRequest(
        app,
        apiPath(prefix, `software/digitalised-tracking-system/${deviceSn}`),
        body,
      );
      expect(res.status).toBe(200);
      expect(res.body.code).toBe(RESPONSE_CODES.SUCCESS);
      expect(res.body.msg).toBe('success');
    });

    it('should return 200 and code 10000 when patching existing vr-training item', async () => {
      const body = buildUpdatePayloadForCategory(CATEGORY_4S_SOFTWARE.VR_TRAINING);
      const res = await patchRequest(
        app,
        apiPath(prefix, `software/vr-training/${trainingId}`),
        body,
      );
      expect(res.status).toBe(200);
      expect(res.body.code).toBe(RESPONSE_CODES.SUCCESS);
      expect(res.body.msg).toBe('success');
    });

    it('should return 200 and code 10000 when updating software item with required fields only', async () => {
      for (const category4S of Object.values(CATEGORY_4S_SOFTWARE)) {
        const id =
          category4S === CATEGORY_4S_SOFTWARE.E_PERMIT
            ? epermitId
            : category4S === CATEGORY_4S_SOFTWARE.DIGITALISED_TRACKING_SYSTEM
              ? deviceSn
              : trainingId;
        const body = buildUpdatePayloadMinimalForCategory(category4S);
        const res = await patchRequest(
          app,
          apiPath(prefix, `software/${category4S}/${id}`),
          body,
        );
        expect(res.status).toBe(200);
        expect(res.body.code).toBe(RESPONSE_CODES.SUCCESS);
        expect(res.body.msg).toBe('success');
      }
    });

    it('should return 400 when category4S path param is invalid', async () => {
      const body = buildUpdatePayloadForCategory(CATEGORY_4S_SOFTWARE.E_PERMIT);
      const res = await patchRequest(
        app,
        apiPath(prefix, `software/invalid-category/${epermitId}`),
        body,
      );
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('code');
      expect(res.body).toHaveProperty('msg');
    });

    it('should return 400 when body has invalid field types', async () => {
      const body = buildUpdatePayloadForCategory(CATEGORY_4S_SOFTWARE.E_PERMIT);
      ((body as Record<string, unknown>).epermitProperties as Record<string, unknown>).epermitStatus =
        'invalid' as unknown;
      const res = await patchRequest(
        app,
        apiPath(prefix, `software/e-permit/${epermitId}`),
        body,
      );
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('code');
      expect(res.body).toHaveProperty('msg');
    });

    it('should return 200 when updating non-existent e-permit item (upsert)', async () => {
      const upsertId = `${E2E_PREFIX}-epermit-upsert-${Date.now()}`;
      const body = buildUpdatePayloadForCategory(CATEGORY_4S_SOFTWARE.E_PERMIT);
      const res = await patchRequest(
        app,
        apiPath(prefix, `software/e-permit/${upsertId}`),
        body,
      );
      expect(res.status).toBe(200);
      expect(res.body.code).toBe(RESPONSE_CODES.SUCCESS);
    });

    it('should return 200 when updating non-existent digitalised-tracking-system deviceSn (upsert)', async () => {
      const upsertId = `${E2E_PREFIX}-dt-upsert-${Date.now()}`;
      const addPayload = buildSoftwareItemsForCategory(
        CATEGORY_4S_SOFTWARE.DIGITALISED_TRACKING_SYSTEM,
        upsertId,
      )[0] as Record<string, unknown>;
      const body = {
        siteId: addPayload.siteId,
        cicSiteId: addPayload.cicSiteId,
        plantToolProperties: addPayload.plantToolProperties,
      };
      const res = await patchRequest(
        app,
        apiPath(prefix, `software/digitalised-tracking-system/${upsertId}`),
        body,
      );
      expect(res.status).toBe(200);
      expect(res.body.code).toBe(RESPONSE_CODES.SUCCESS);
    });

    it('should return 401 when Authorization header is missing for PATCH', async () => {
      const body = buildUpdatePayloadForCategory(CATEGORY_4S_SOFTWARE.E_PERMIT);
      const res = await request(app.getHttpServer())
        .patch(apiPath(prefix, `software/e-permit/${epermitId}`))
        .set({ 'Content-Type': 'application/json' })
        .send(body);
      if (process.env.OAUTH2_BYPASS === 'true') {
        expect([200, 400, 500]).toContain(res.status);
        return;
      }
      expect(res.status).toBe(401);
    });

    it('should return 413 when PATCH body exceeds payload limit', async () => {
      const huge = 'x'.repeat(10 * 1024 * 1024 + 1);
      const body = {
        ...buildUpdatePayloadForCategory(CATEGORY_4S_SOFTWARE.E_PERMIT),
        huge,
      };
      const res = await patchRequest(
        app,
        apiPath(prefix, `software/e-permit/${epermitId}`),
        body,
      );
      expect(res.status).toBe(413);
      expect(res.body.code).toBe(RESPONSE_CODES.PAYLOAD_TOO_LARGE);
    });
  });

  describe('Software-003 Delete software related data', () => {
    const epermitIdToDelete = `${E2E_PREFIX}-epermit-delete`;
    const deviceSnToDelete = `${E2E_PREFIX}-dt-delete`;
    const trainingIdToDelete = `${E2E_PREFIX}-vr-delete`;

    beforeAll(async () => {
      await postRequest(app, apiPath(prefix, 'software/e-permit'), [
        ...buildSoftwareItemsForCategory(CATEGORY_4S_SOFTWARE.E_PERMIT, epermitIdToDelete),
      ]);
      await postRequest(
        app,
        apiPath(prefix, 'software/digitalised-tracking-system'),
        buildSoftwareItemsForCategory(
          CATEGORY_4S_SOFTWARE.DIGITALISED_TRACKING_SYSTEM,
          deviceSnToDelete,
        ),
      );
      await postRequest(app, apiPath(prefix, 'software/vr-training'), [
        ...buildSoftwareItemsForCategory(CATEGORY_4S_SOFTWARE.VR_TRAINING, trainingIdToDelete),
      ]);
    });

    it('should return 200 and code 10000 when deleting existing e-permit item', async () => {
      const res = await deleteRequest(
        app,
        apiPath(prefix, `software/e-permit/${epermitIdToDelete}`),
      );
      expect(res.status).toBe(200);
      expect(res.body.code).toBe(RESPONSE_CODES.SUCCESS);
      expect(res.body.msg).toBe('success');
    });

    it('should return 200 and code 10000 when deleting existing digitalised-tracking-system device', async () => {
      const res = await deleteRequest(
        app,
        apiPath(prefix, `software/digitalised-tracking-system/${deviceSnToDelete}`),
      );
      expect(res.status).toBe(200);
      expect(res.body.code).toBe(RESPONSE_CODES.SUCCESS);
      expect(res.body.msg).toBe('success');
    });

    it('should return 200 and code 10000 when deleting existing vr-training item', async () => {
      const res = await deleteRequest(
        app,
        apiPath(prefix, `software/vr-training/${trainingIdToDelete}`),
      );
      expect(res.status).toBe(200);
      expect(res.body.code).toBe(RESPONSE_CODES.SUCCESS);
      expect(res.body.msg).toBe('success');
    });

    it('should return 400 when category4S path param is invalid', async () => {
      const res = await deleteRequest(
        app,
        apiPath(prefix, `software/invalid-category/${E2E_PREFIX}-id`),
      );
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('code');
      expect(res.body).toHaveProperty('msg');
    });

    it('should return 400 when deleting non-existent e-permit entry', async () => {
      const res = await deleteRequest(
        app,
        apiPath(prefix, `software/e-permit/${E2E_PREFIX}-epermit-never-created-${Date.now()}`),
      );
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('code');
      expect(res.body).toHaveProperty('msg');
    });

    it('should return 404 when deleting non-existent digitalised-tracking-system deviceSn', async () => {
      const res = await deleteRequest(
        app,
        apiPath(prefix, `software/digitalised-tracking-system/${E2E_PREFIX}-dt-never-created-${Date.now()}`),
      );
      expect(res.status).toBe(404);
      expect(res.body).toHaveProperty('code');
      expect(res.body).toHaveProperty('msg');
    });

    it('should return 401 when Authorization header is missing', async () => {
      const res = await request(app.getHttpServer())
        .delete(apiPath(prefix, `software/e-permit/${epermitIdToDelete}`));
      if (process.env.OAUTH2_BYPASS === 'true') {
        expect([200, 400, 401, 404, 500]).toContain(res.status);
        return;
      }
      expect(res.status).toBe(401);
    });
  });
});
