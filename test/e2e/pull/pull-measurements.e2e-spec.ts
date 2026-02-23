import { INestApplication } from '@nestjs/common';
import { SpVendorPullWorker } from '../../../src/sp-vendor/sp-vendor.pull.worker';
import { SpVendorService } from '../../../src/sp-vendor/sp-vendor.service';
import { QUEUE_MESSAGE_PATTERNS } from '../../../src/common/constants/message-patterns.constant';
import {
  createPullE2eApp,
  createMockRmqContext,
  getMeasurementPayloadsByPattern,
  buildMockMeasurementListWithAllCicMetricTypes,
  cleanupPullE2eData,
  MEASUREMENT_CATEGORY_4S_PULL,
  MEASUREMENT_PATTERN_BY_CATEGORY,
  CIC_DOC_METRIC_TYPES_BY_CATEGORY_PULL,
  E2E_PULL_PREFIX,
  E2E_PULL_SITE_ID,
} from './helpers/pull-e2e.helper';

const MEASUREMENT_DEVICE_SN = `${E2E_PULL_PREFIX}-measurement-device`;

describe('Pull flow – SpVendorPullWorker measurements', () => {
  let app: INestApplication;
  let publishCalls: { pattern: string; payload: unknown }[];
  let getMeasurementsSpy: jest.SpyInstance;

  beforeAll(async () => {
    const result = await createPullE2eApp();
    app = result.app;
    publishCalls = result.publishCalls;
    getMeasurementsSpy = jest
      .spyOn(SpVendorService.prototype, 'getMeasurements')
      .mockResolvedValue({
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
    getMeasurementsSpy?.mockRestore();
    try {
      if (app) await cleanupPullE2eData(app);
    } finally {
      if (app) await app.close();
    }
  });

  async function runPull(): Promise<void> {
    const worker = app.get(SpVendorPullWorker);
    const { context, ack } = createMockRmqContext();
    await worker.handlePullMeasurements(
      { siteId: E2E_PULL_SITE_ID, type: QUEUE_MESSAGE_PATTERNS.SP_VENDOR_PULL_MEASUREMENT },
      context,
    );
    expect(ack).toHaveBeenCalledTimes(1);
  }

  describe('happy path', () => {
    it('should fetch measurements from SP (mocked) and publish to measurement pattern with correct payload', async () => {
      const mockMeasurementList = [
        {
          category4S: 'smart-monitoring-device',
          siteId: E2E_PULL_SITE_ID,
          cicSiteId: 1,
          deviceSn: MEASUREMENT_DEVICE_SN,
          pushAt: '2025-01-06T10:30:00+08:00',
          measurements: [
            {
              metricType: 'heartRate',
              dataType: 'number',
              value: 72,
              unit: '/min',
              observedAt: '2025-01-06T10:30:00+08:00',
            },
          ],
        },
      ];
      getMeasurementsSpy.mockResolvedValueOnce({
        code: 10000,
        msg: 'success',
        data: {
          totalCount: 1,
          pageNum: 1,
          pageSize: 200,
          list: mockMeasurementList,
        },
      } as any);

      await runPull();

      const payloads = getMeasurementPayloadsByPattern(
        publishCalls,
        QUEUE_MESSAGE_PATTERNS.SMART_MONITORING_DEVICE_MEASUREMENT,
      );
      expect(payloads.length).toBeGreaterThanOrEqual(1);
      const lastPayload = payloads[payloads.length - 1];
      expect(lastPayload.data.length).toBeGreaterThanOrEqual(1);
      expect(lastPayload.siteId).toBe(E2E_PULL_SITE_ID);
      const firstItem = lastPayload.data[0] as { measurement?: { type?: string; dataType?: string }; deviceSn?: string };
      expect(firstItem.measurement?.type).toBe('heartRate');
      expect(firstItem.measurement?.dataType).toBe('number');
      expect(firstItem.deviceSn).toBe(MEASUREMENT_DEVICE_SN);
    });
  });

  describe('edge cases', () => {
    it('should ack and not publish when siteId is missing', async () => {
      const worker = app.get(SpVendorPullWorker);
      const { context, ack } = createMockRmqContext();
      const beforeCalls = getMeasurementPayloadsByPattern(
        publishCalls,
        QUEUE_MESSAGE_PATTERNS.SMART_MONITORING_DEVICE_MEASUREMENT,
      ).length;

      await worker.handlePullMeasurements(
        { siteId: undefined as any, type: QUEUE_MESSAGE_PATTERNS.SP_VENDOR_PULL_MEASUREMENT },
        context,
      );

      expect(ack).toHaveBeenCalledTimes(1);
      expect(
        getMeasurementPayloadsByPattern(
          publishCalls,
          QUEUE_MESSAGE_PATTERNS.SMART_MONITORING_DEVICE_MEASUREMENT,
        ).length,
      ).toBe(beforeCalls);
    });

    it('should ack and not publish when siteId is null', async () => {
      const worker = app.get(SpVendorPullWorker);
      const { context, ack } = createMockRmqContext();
      const beforeCalls = getMeasurementPayloadsByPattern(
        publishCalls,
        QUEUE_MESSAGE_PATTERNS.SMART_MONITORING_DEVICE_MEASUREMENT,
      ).length;

      await worker.handlePullMeasurements(
        { siteId: null as any, type: QUEUE_MESSAGE_PATTERNS.SP_VENDOR_PULL_MEASUREMENT },
        context,
      );

      expect(ack).toHaveBeenCalledTimes(1);
      expect(
        getMeasurementPayloadsByPattern(
          publishCalls,
          QUEUE_MESSAGE_PATTERNS.SMART_MONITORING_DEVICE_MEASUREMENT,
        ).length,
      ).toBe(beforeCalls);
    });

    it('should ack and not publish when siteId is empty string', async () => {
      const worker = app.get(SpVendorPullWorker);
      const { context, ack } = createMockRmqContext();
      const beforeCalls = getMeasurementPayloadsByPattern(
        publishCalls,
        QUEUE_MESSAGE_PATTERNS.SMART_MONITORING_DEVICE_MEASUREMENT,
      ).length;

      await worker.handlePullMeasurements(
        { siteId: '', type: QUEUE_MESSAGE_PATTERNS.SP_VENDOR_PULL_MEASUREMENT },
        context,
      );

      expect(ack).toHaveBeenCalledTimes(1);
      expect(
        getMeasurementPayloadsByPattern(
          publishCalls,
          QUEUE_MESSAGE_PATTERNS.SMART_MONITORING_DEVICE_MEASUREMENT,
        ).length,
      ).toBe(beforeCalls);
    });

    it('should ack and not publish when getMeasurements returns empty list', async () => {
      getMeasurementsSpy.mockImplementation(async () => ({
        code: 10000,
        msg: 'success',
        data: { totalCount: 0, pageNum: 1, pageSize: 200, list: [] },
      }));
      const worker = app.get(SpVendorPullWorker);
      const { context, ack } = createMockRmqContext();
      const beforeCalls = getMeasurementPayloadsByPattern(
        publishCalls,
        QUEUE_MESSAGE_PATTERNS.SMART_MONITORING_DEVICE_MEASUREMENT,
      ).length;

      await worker.handlePullMeasurements(
        { siteId: E2E_PULL_SITE_ID, type: QUEUE_MESSAGE_PATTERNS.SP_VENDOR_PULL_MEASUREMENT },
        context,
      );

      expect(ack).toHaveBeenCalledTimes(1);
      expect(
        getMeasurementPayloadsByPattern(
          publishCalls,
          QUEUE_MESSAGE_PATTERNS.SMART_MONITORING_DEVICE_MEASUREMENT,
        ).length,
      ).toBe(beforeCalls);
      getMeasurementsSpy.mockResolvedValue({
        code: 10000,
        msg: 'success',
        data: { totalCount: 0, pageNum: 1, pageSize: 200, list: [] },
      } as any);
    });

    it('should ack and not publish when getMeasurements throws', async () => {
      getMeasurementsSpy.mockRejectedValueOnce(new Error('SP API error'));
      const worker = app.get(SpVendorPullWorker);
      const { context, ack } = createMockRmqContext();
      const beforeCalls = getMeasurementPayloadsByPattern(
        publishCalls,
        QUEUE_MESSAGE_PATTERNS.SMART_MONITORING_DEVICE_MEASUREMENT,
      ).length;

      await worker.handlePullMeasurements(
        { siteId: E2E_PULL_SITE_ID, type: QUEUE_MESSAGE_PATTERNS.SP_VENDOR_PULL_MEASUREMENT },
        context,
      );

      expect(ack).toHaveBeenCalledTimes(1);
      expect(
        getMeasurementPayloadsByPattern(
          publishCalls,
          QUEUE_MESSAGE_PATTERNS.SMART_MONITORING_DEVICE_MEASUREMENT,
        ).length,
      ).toBe(beforeCalls);
    });
  });

  describe('CIC doc metricTypes per category', () => {
    it.each(MEASUREMENT_CATEGORY_4S_PULL)(
      'should publish all CIC doc metricTypes to correct pattern for category %s',
      async (category4S) => {
        const deviceSn = `${E2E_PULL_PREFIX}-measurement-${category4S.replace(/-/g, '_')}`;
        const mockItem = buildMockMeasurementListWithAllCicMetricTypes(category4S, deviceSn);
        const expectedMetricTypes = CIC_DOC_METRIC_TYPES_BY_CATEGORY_PULL[category4S].map((m) => m.metricType);
        getMeasurementsSpy.mockImplementation(async () => ({
          code: 10000,
          msg: 'success',
          data: { totalCount: 1, pageNum: 1, pageSize: 200, list: [mockItem] },
        }));

        const worker = app.get(SpVendorPullWorker);
        const { context, ack } = createMockRmqContext();
        await worker.handlePullMeasurements(
          { siteId: E2E_PULL_SITE_ID, type: QUEUE_MESSAGE_PATTERNS.SP_VENDOR_PULL_MEASUREMENT },
          context,
        );
        expect(ack).toHaveBeenCalledTimes(1);

        const pattern = MEASUREMENT_PATTERN_BY_CATEGORY[category4S];
        const payloads = getMeasurementPayloadsByPattern(publishCalls, pattern);
        expect(payloads.length).toBeGreaterThanOrEqual(1);
        const lastPayload = payloads[payloads.length - 1];

        const publishedMetricTypes = ((lastPayload?.data ?? []) as Array<{
          measurement?: { type?: string };
        }>)
          .map((item) => item.measurement?.type)
          .filter((t) => !!t);

        expect(publishedMetricTypes.length).toBe(expectedMetricTypes.length);
        expect(new Set(publishedMetricTypes)).toEqual(new Set(expectedMetricTypes));

        getMeasurementsSpy.mockResolvedValue({
          code: 10000,
          msg: 'success',
          data: { totalCount: 0, pageNum: 1, pageSize: 200, list: [] },
        } as any);
      },
    );
  });
});
