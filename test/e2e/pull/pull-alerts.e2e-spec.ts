import { INestApplication } from '@nestjs/common';
import { SpVendorPullWorker } from '../../../src/sp-vendor/sp-vendor.pull.worker';
import { SpVendorService } from '../../../src/sp-vendor/sp-vendor.service';
import { SpVendorAlertDto } from '../../../src/sp-vendor/dto/sp-vendor-alert.dto';
import { QUEUE_MESSAGE_PATTERNS } from '../../../src/common/constants/message-patterns.constant';
import {
  createPullE2eApp,
  createMockRmqContext,
  getAlertPayloadsByPattern,
  cleanupPullE2eData,
  ALERT_PATTERN_BY_CATEGORY,
  E2E_PULL_PREFIX,
  E2E_PULL_SITE_ID,
} from './helpers/pull-e2e.helper';
import { CATEGORY_4S_IOT_DEVICE } from '../../../src/common/constants/category4s.constant';

const ALERT_DEVICE_SN = `${E2E_PULL_PREFIX}-alert-device`;

const ALERT_DEVICE_CATEGORIES = [
  CATEGORY_4S_IOT_DEVICE.SMART_MONITORING_DEVICE,
  CATEGORY_4S_IOT_DEVICE.AI_MONITORING,
  CATEGORY_4S_IOT_DEVICE.TOWER_CRANE,
  CATEGORY_4S_IOT_DEVICE.CONFINED_SPACE,
  CATEGORY_4S_IOT_DEVICE.LOCK_KEY,
  CATEGORY_4S_IOT_DEVICE.SCAFFOLD_COUPLER,
  CATEGORY_4S_IOT_DEVICE.MOBILE_PLANT_OPERATION,
  CATEGORY_4S_IOT_DEVICE.MEWP,
] as const;

function buildMockSmartMonitoringAlertListItem(deviceSn: string, alertId: string): SpVendorAlertDto {
  return new SpVendorAlertDto({
    category4S: 'smart-monitoring-device',
    siteId: E2E_PULL_SITE_ID,
    cicSiteId: 1,
    deviceSn,
    pushAt: '2025-01-06T14:40:16+08:00',
    alertProperties: {
      alertId,
      alertStatus: 0,
      alertType: 'abnormal-body-temperature',
      alertLevel: 0,
      alertMessage: { 'en-HK': 'e2e alert', 'zh-HK': 'e2e 警報', 'zh-CN': 'e2e 警报' },
      alertTime: '2025-01-06T14:40:16+08:00',
      alertNum: 40,
    },
    additionalProperties: {
      imageUrl: 'https://example.com/e2e.jpeg',
      notifyRecipient: { name: 'Mike', phone: '65460369' },
      triggerPersonnel: { id: 'W1001', name: 'Iris' },
    },
  });
}

function buildMockAlertByCategory(category4S: string, deviceSn: string, alertId: string): SpVendorAlertDto {
  return new SpVendorAlertDto({
    category4S,
    siteId: E2E_PULL_SITE_ID,
    cicSiteId: 1,
    deviceSn,
    pushAt: '2025-01-06T14:40:16+08:00',
    alertProperties: {
      alertId,
      alertStatus: 0,
      alertType: 'abnormal-body-temperature',
      alertLevel: 0,
      alertMessage: { 'en-HK': 'e2e alert', 'zh-HK': 'e2e 警報', 'zh-CN': 'e2e 警报' },
      alertTime: '2025-01-06T14:40:16+08:00',
      alertNum: 40,
    },
    additionalProperties: {
      imageUrl: 'https://example.com/e2e.jpeg',
      notifyRecipient: { name: 'Mike', phone: '65460369' },
      triggerPersonnel: { id: 'W1001', name: 'Iris' },
    },
  });
}

describe('Pull flow – SpVendorPullWorker alerts', () => {
  let app: INestApplication;
  let publishCalls: { pattern: string; payload: unknown }[];
  let getAlertsSpy: jest.SpyInstance;

  beforeAll(async () => {
    const result = await createPullE2eApp();
    app = result.app;
    publishCalls = result.publishCalls;
    getAlertsSpy = jest.spyOn(SpVendorService.prototype, 'getAlerts').mockResolvedValue({
      code: 10000,
      msg: 'success',
      data: {
        totalCount: 0,
        pageNum: 1,
        pageSize: 200,
        list: [],
      },
    } as any);
  });

  afterAll(async () => {
    getAlertsSpy?.mockRestore();
    try {
      if (app) await cleanupPullE2eData(app);
    } finally {
      if (app) await app.close();
    }
  });

  async function runPull(): Promise<void> {
    const worker = app.get(SpVendorPullWorker);
    const { context, ack } = createMockRmqContext();
    await worker.handlePullAlerts(
      { siteId: E2E_PULL_SITE_ID, type: QUEUE_MESSAGE_PATTERNS.SP_VENDOR_PULL_ALERT },
      context,
    );
    expect(ack).toHaveBeenCalledTimes(1);
  }

  describe('happy path', () => {
    it('should fetch alerts from SP (mocked) and publish to alert pattern with correct payload', async () => {
      const alertId = `${E2E_PULL_PREFIX}-alert-001`;
      const mockAlertList = [buildMockSmartMonitoringAlertListItem(ALERT_DEVICE_SN, alertId)];
      getAlertsSpy.mockResolvedValueOnce({
        code: 10000,
        msg: 'success',
        data: {
          totalCount: 1,
          pageNum: 1,
          pageSize: 200,
          list: mockAlertList,
        },
      } as any);

      await runPull();

      const payloads = getAlertPayloadsByPattern(
        publishCalls,
        QUEUE_MESSAGE_PATTERNS.SMART_MONITORING_DEVICE_ALERT,
      );
      expect(payloads.length).toBeGreaterThanOrEqual(1);
      const lastPayload = payloads[payloads.length - 1];
      expect(lastPayload.data.length).toBeGreaterThanOrEqual(1);
      expect(lastPayload.siteId).toBe(E2E_PULL_SITE_ID);
      const firstAlert = lastPayload.data[0] as { alertId?: string; alertLevel?: number; alertType?: string };
      expect(firstAlert.alertId).toBeDefined();
      expect(firstAlert.alertLevel).toBe(0);
      expect(firstAlert.alertType).toBe('abnormal-body-temperature');
    });
  });

  describe('edge cases', () => {
    it('should ack and not publish when siteId is missing', async () => {
      const worker = app.get(SpVendorPullWorker);
      const { context, ack } = createMockRmqContext();
      const beforeCalls = getAlertPayloadsByPattern(
        publishCalls,
        QUEUE_MESSAGE_PATTERNS.SMART_MONITORING_DEVICE_ALERT,
      ).length;

      await worker.handlePullAlerts(
        { siteId: undefined as any, type: QUEUE_MESSAGE_PATTERNS.SP_VENDOR_PULL_ALERT },
        context,
      );

      expect(ack).toHaveBeenCalledTimes(1);
      expect(
        getAlertPayloadsByPattern(
          publishCalls,
          QUEUE_MESSAGE_PATTERNS.SMART_MONITORING_DEVICE_ALERT,
        ).length,
      ).toBe(beforeCalls);
    });

    it('should ack and not publish when siteId is null', async () => {
      const worker = app.get(SpVendorPullWorker);
      const { context, ack } = createMockRmqContext();
      const beforeCalls = getAlertPayloadsByPattern(
        publishCalls,
        QUEUE_MESSAGE_PATTERNS.SMART_MONITORING_DEVICE_ALERT,
      ).length;

      await worker.handlePullAlerts(
        { siteId: null as any, type: QUEUE_MESSAGE_PATTERNS.SP_VENDOR_PULL_ALERT },
        context,
      );

      expect(ack).toHaveBeenCalledTimes(1);
      expect(
        getAlertPayloadsByPattern(
          publishCalls,
          QUEUE_MESSAGE_PATTERNS.SMART_MONITORING_DEVICE_ALERT,
        ).length,
      ).toBe(beforeCalls);
    });

    it('should ack and not publish when siteId is empty string', async () => {
      const worker = app.get(SpVendorPullWorker);
      const { context, ack } = createMockRmqContext();
      const beforeCalls = getAlertPayloadsByPattern(
        publishCalls,
        QUEUE_MESSAGE_PATTERNS.SMART_MONITORING_DEVICE_ALERT,
      ).length;

      await worker.handlePullAlerts(
        { siteId: '', type: QUEUE_MESSAGE_PATTERNS.SP_VENDOR_PULL_ALERT },
        context,
      );

      expect(ack).toHaveBeenCalledTimes(1);
      expect(
        getAlertPayloadsByPattern(
          publishCalls,
          QUEUE_MESSAGE_PATTERNS.SMART_MONITORING_DEVICE_ALERT,
        ).length,
      ).toBe(beforeCalls);
    });

    it('should ack and not publish when getAlerts returns empty list', async () => {
      getAlertsSpy.mockResolvedValueOnce({
        code: 10000,
        msg: 'success',
        data: { totalCount: 0, pageNum: 1, pageSize: 200, list: [] },
      } as any);

      const worker = app.get(SpVendorPullWorker);
      const { context, ack } = createMockRmqContext();
      const beforeCalls = getAlertPayloadsByPattern(
        publishCalls,
        QUEUE_MESSAGE_PATTERNS.SMART_MONITORING_DEVICE_ALERT,
      ).length;

      await worker.handlePullAlerts(
        { siteId: E2E_PULL_SITE_ID, type: QUEUE_MESSAGE_PATTERNS.SP_VENDOR_PULL_ALERT },
        context,
      );

      expect(ack).toHaveBeenCalledTimes(1);
      expect(
        getAlertPayloadsByPattern(
          publishCalls,
          QUEUE_MESSAGE_PATTERNS.SMART_MONITORING_DEVICE_ALERT,
        ).length,
      ).toBe(beforeCalls);
    });

    it('should ack and not publish when getAlerts throws', async () => {
      getAlertsSpy.mockRejectedValueOnce(new Error('SP API error'));
      const worker = app.get(SpVendorPullWorker);
      const { context, ack } = createMockRmqContext();
      const beforeCalls = getAlertPayloadsByPattern(
        publishCalls,
        QUEUE_MESSAGE_PATTERNS.SMART_MONITORING_DEVICE_ALERT,
      ).length;

      await worker.handlePullAlerts(
        { siteId: E2E_PULL_SITE_ID, type: QUEUE_MESSAGE_PATTERNS.SP_VENDOR_PULL_ALERT },
        context,
      );

      expect(ack).toHaveBeenCalledTimes(1);
      expect(
        getAlertPayloadsByPattern(
          publishCalls,
          QUEUE_MESSAGE_PATTERNS.SMART_MONITORING_DEVICE_ALERT,
        ).length,
      ).toBe(beforeCalls);
    });
  });

  describe('per category', () => {
    it.each(ALERT_DEVICE_CATEGORIES)(
      'should publish one alert to correct pattern for category %s',
      async (category4S) => {
        const deviceSn = `${E2E_PULL_PREFIX}-alert-${category4S.replace(/-/g, '_')}`;
        const alertId = `${E2E_PULL_PREFIX}-alert-${category4S.replace(/-/g, '_')}-001`;
        const mockList = [buildMockAlertByCategory(category4S, deviceSn, alertId)];
        getAlertsSpy.mockResolvedValueOnce({
          code: 10000,
          msg: 'success',
          data: { totalCount: 1, pageNum: 1, pageSize: 200, list: mockList },
        } as any);

        const worker = app.get(SpVendorPullWorker);
        const { context, ack } = createMockRmqContext();
        await worker.handlePullAlerts(
          { siteId: E2E_PULL_SITE_ID, type: QUEUE_MESSAGE_PATTERNS.SP_VENDOR_PULL_ALERT },
          context,
        );
        expect(ack).toHaveBeenCalledTimes(1);

        const pattern = ALERT_PATTERN_BY_CATEGORY[category4S];
        const payloads = getAlertPayloadsByPattern(publishCalls, pattern);
        expect(payloads.length).toBeGreaterThanOrEqual(1);
        const lastPayload = payloads[payloads.length - 1];
        expect(lastPayload.data.length).toBeGreaterThanOrEqual(1);
        expect(lastPayload.siteId).toBe(E2E_PULL_SITE_ID);
        const firstAlert = lastPayload.data[0] as { deviceSn?: string; alertId?: string };
        expect(firstAlert.deviceSn).toBe(deviceSn);
        expect(firstAlert.alertId).toBe(alertId);
      },
    );
  });
});
