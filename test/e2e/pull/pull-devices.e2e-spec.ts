import { INestApplication } from '@nestjs/common';
import { MewpPullWorker } from '../../../src/modules/mewp-sgd/controllers/mewp.pull.worker';
import { TowerCranePullWorker } from '../../../src/modules/tower-crane/controllers/tower-crane.pull.worker';
import { SmartMonitoringPullWorker } from '../../../src/modules/smart-monitoring/controllers/smart-monitoring.pull.worker';
import { ConfinedSpacePullWorker } from '../../../src/modules/confined-space-monitoring/controllers/confined-space.pull.worker';
import { LockKeyPullWorker } from '../../../src/modules/lock-key-system/controllers/lock-key.pull.worker';
import { ScaffoldCouplerPullWorker } from '../../../src/modules/scaffold-coupler-monitoring/controllers/scaffold-coupler.pull.worker';
import { MobilePlantPullWorker } from '../../../src/modules/mobile-plant/controllers/mobile-plant.pull.worker';
import { AiMonitoringPullWorker } from '../../../src/modules/ai-monitoring/controllers/ai-monitoring.pull.worker';
import { SpVendorService } from '../../../src/sp-vendor/sp-vendor.service';
import { QUEUE_MESSAGE_PATTERNS } from '../../../src/common/constants/message-patterns.constant';
import { CATEGORY_4S_IOT_DEVICE } from '../../../src/common/constants/category4s.constant';
import {
  createPullE2eApp,
  createMockRmqContext,
  getIotDevice4SPayloads,
  buildMockMewpDeviceList,
  buildMockDeviceListByCategory,
  cleanupPullE2eData,
  assertDeviceItemMatchesDto,
  E2E_PULL_PREFIX,
  E2E_PULL_SITE_ID,
} from './helpers/pull-e2e.helper';

const DEVICE_PULL_CONFIG: Array<{
  category4S: string;
  pattern: string;
  Worker: new (...args: any[]) => { handlePullDevices: (msg: any, ctx: any) => Promise<void> };
}> = [
    { category4S: CATEGORY_4S_IOT_DEVICE.MEWP, pattern: QUEUE_MESSAGE_PATTERNS.MEWP_PULL_DEVICE, Worker: MewpPullWorker },
    { category4S: CATEGORY_4S_IOT_DEVICE.TOWER_CRANE, pattern: QUEUE_MESSAGE_PATTERNS.TOWER_CRANE_PULL_DEVICE, Worker: TowerCranePullWorker },
    { category4S: CATEGORY_4S_IOT_DEVICE.SMART_MONITORING_DEVICE, pattern: QUEUE_MESSAGE_PATTERNS.SMART_MONITORING_DEVICE_PULL_DEVICE, Worker: SmartMonitoringPullWorker },
    { category4S: CATEGORY_4S_IOT_DEVICE.CONFINED_SPACE, pattern: QUEUE_MESSAGE_PATTERNS.CONFINED_SPACE_PULL_DEVICE, Worker: ConfinedSpacePullWorker },
    { category4S: CATEGORY_4S_IOT_DEVICE.LOCK_KEY, pattern: QUEUE_MESSAGE_PATTERNS.LOCK_KEY_PULL_DEVICE, Worker: LockKeyPullWorker },
    { category4S: CATEGORY_4S_IOT_DEVICE.SCAFFOLD_COUPLER, pattern: QUEUE_MESSAGE_PATTERNS.SCAFFOLD_COUPLER_PULL_DEVICE, Worker: ScaffoldCouplerPullWorker },
    { category4S: CATEGORY_4S_IOT_DEVICE.MOBILE_PLANT_OPERATION, pattern: QUEUE_MESSAGE_PATTERNS.MOBILE_PLANT_OPERATION_PULL_DEVICE, Worker: MobilePlantPullWorker },
    { category4S: CATEGORY_4S_IOT_DEVICE.AI_MONITORING, pattern: QUEUE_MESSAGE_PATTERNS.AI_MONITORING_PULL_DEVICE, Worker: AiMonitoringPullWorker },
  ];

describe('Pull flow – device workers (MEWP)', () => {
  let app: INestApplication;
  let publishCalls: { pattern: string; payload: unknown }[];
  let getDevicesSpy: jest.SpyInstance;

  beforeAll(async () => {
    const result = await createPullE2eApp();
    app = result.app;
    publishCalls = result.publishCalls;
    getDevicesSpy = jest
      .spyOn(SpVendorService.prototype, 'getDevices')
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
    getDevicesSpy?.mockRestore();
    try {
      if (app) await cleanupPullE2eData(app);
    } finally {
      if (app) await app.close();
    }
  });

  async function runPull(): Promise<void> {
    const worker = app.get(MewpPullWorker);
    const { context, ack } = createMockRmqContext();
    await worker.handlePullDevices({ siteId: E2E_PULL_SITE_ID, type: QUEUE_MESSAGE_PATTERNS.MEWP_PULL_DEVICE }, context);
    expect(ack).toHaveBeenCalledTimes(1);
  }

  describe('happy path', () => {
    it('should fetch devices from SP (mocked) and publish to IOT_DEVICE_4S with correct payload', async () => {
      const deviceList = buildMockMewpDeviceList(2);
      getDevicesSpy.mockResolvedValueOnce({
        code: 10000,
        msg: 'success',
        data: {
          totalCount: 2,
          pageNum: 1,
          pageSize: 200,
          list: deviceList,
        },
      } as any);

      await runPull();

      const iotPayloads = getIotDevice4SPayloads(publishCalls);
      expect(iotPayloads.length).toBeGreaterThanOrEqual(1);
      const lastPayload = iotPayloads[iotPayloads.length - 1];
      expect(lastPayload.data).toHaveLength(2);
      expect(lastPayload.siteId).toBe(E2E_PULL_SITE_ID);
    });
  });

  describe('large batch', () => {
    it('should publish 20 devices to IOT_DEVICE_4S with correct payload', async () => {
      const deviceList = buildMockMewpDeviceList(20, `${E2E_PULL_PREFIX}-batch20`);
      getDevicesSpy.mockResolvedValueOnce({
        code: 10000,
        msg: 'success',
        data: {
          totalCount: 20,
          pageNum: 1,
          pageSize: 200,
          list: deviceList,
        },
      } as any);

      await runPull();

      const iotPayloads = getIotDevice4SPayloads(publishCalls);
      const lastPayload = iotPayloads[iotPayloads.length - 1];
      expect(lastPayload.data).toHaveLength(20);
      expect(lastPayload.siteId).toBe(E2E_PULL_SITE_ID);
    });
  });

  describe('edge cases', () => {
    it('should ack and not publish when siteId is missing', async () => {
      const worker = app.get(MewpPullWorker);
      const { context, ack } = createMockRmqContext();
      const beforeIotCalls = getIotDevice4SPayloads(publishCalls).length;

      await worker.handlePullDevices(
        { siteId: undefined as any, type: QUEUE_MESSAGE_PATTERNS.MEWP_PULL_DEVICE },
        context,
      );

      expect(ack).toHaveBeenCalledTimes(1);
      expect(getIotDevice4SPayloads(publishCalls).length).toBe(beforeIotCalls);
    });

    it('should ack and not publish when siteId is null', async () => {
      const worker = app.get(MewpPullWorker);
      const { context, ack } = createMockRmqContext();
      const beforeIotCalls = getIotDevice4SPayloads(publishCalls).length;

      await worker.handlePullDevices(
        { siteId: null as any, type: QUEUE_MESSAGE_PATTERNS.MEWP_PULL_DEVICE },
        context,
      );

      expect(ack).toHaveBeenCalledTimes(1);
      expect(getIotDevice4SPayloads(publishCalls).length).toBe(beforeIotCalls);
    });

    it('should ack and not publish when siteId is empty string', async () => {
      const worker = app.get(MewpPullWorker);
      const { context, ack } = createMockRmqContext();
      const beforeIotCalls = getIotDevice4SPayloads(publishCalls).length;

      await worker.handlePullDevices(
        { siteId: '', type: QUEUE_MESSAGE_PATTERNS.MEWP_PULL_DEVICE },
        context,
      );

      expect(ack).toHaveBeenCalledTimes(1);
      expect(getIotDevice4SPayloads(publishCalls).length).toBe(beforeIotCalls);
    });

    it('should ack and not publish when siteId has no vendor keys', async () => {
      const { app: app2, publishCalls: calls2 } = await createPullE2eApp({ validSiteId: 'OTHER_SITE' });

      const worker = app2.get(MewpPullWorker);
      const { context, ack } = createMockRmqContext();
      await worker.handlePullDevices(
        { siteId: E2E_PULL_SITE_ID, type: QUEUE_MESSAGE_PATTERNS.MEWP_PULL_DEVICE },
        context,
      );

      expect(ack).toHaveBeenCalledTimes(1);
      const iotPayloads = getIotDevice4SPayloads(calls2);
      expect(iotPayloads.length).toBe(0);
      await app2.close();
    });

    it('should ack and not publish when getDevices throws', async () => {
      getDevicesSpy.mockRejectedValueOnce(new Error('SP API error'));
      const worker = app.get(MewpPullWorker);
      const { context, ack } = createMockRmqContext();
      const beforeIotCalls = getIotDevice4SPayloads(publishCalls).length;

      await worker.handlePullDevices(
        { siteId: E2E_PULL_SITE_ID, type: QUEUE_MESSAGE_PATTERNS.MEWP_PULL_DEVICE },
        context,
      );

      expect(ack).toHaveBeenCalledTimes(1);
      expect(getIotDevice4SPayloads(publishCalls).length).toBe(beforeIotCalls);
    });

    it('should ack and not publish when SP returns empty list', async () => {
      getDevicesSpy.mockResolvedValueOnce({
        code: 10000,
        msg: 'success',
        data: { totalCount: 0, pageNum: 1, pageSize: 200, list: [] },
      } as any);

      const worker = app.get(MewpPullWorker);
      const { context, ack } = createMockRmqContext();
      const beforeIotCalls = getIotDevice4SPayloads(publishCalls).length;

      await worker.handlePullDevices(
        { siteId: E2E_PULL_SITE_ID, type: QUEUE_MESSAGE_PATTERNS.MEWP_PULL_DEVICE },
        context,
      );

      expect(ack).toHaveBeenCalledTimes(1);
      expect(getIotDevice4SPayloads(publishCalls).length).toBe(beforeIotCalls);
    });
  });

  describe('per category', () => {
    it.each(DEVICE_PULL_CONFIG)(
      'should publish one device to IOT_DEVICE_4S for category $category4S',
      async ({ category4S, pattern, Worker }) => {
        const deviceSnPrefix = `${E2E_PULL_PREFIX}-cat-${category4S.replace(/-/g, '_')}`;
        const deviceList = buildMockDeviceListByCategory(category4S, 1, deviceSnPrefix);
        getDevicesSpy.mockResolvedValueOnce({
          code: 10000,
          msg: 'success',
          data: {
            totalCount: 1,
            pageNum: 1,
            pageSize: 200,
            list: deviceList,
          },
        } as any);

        const worker = app.get(Worker);
        const { context, ack } = createMockRmqContext();
        const iotCountBefore = getIotDevice4SPayloads(publishCalls).length;
        await worker.handlePullDevices({ siteId: E2E_PULL_SITE_ID, type: pattern }, context);
        expect(ack).toHaveBeenCalledTimes(1);

        const payloads = getIotDevice4SPayloads(publishCalls);
        expect(payloads.length).toBe(iotCountBefore + 1);
        const lastPayload = payloads[payloads.length - 1];
        expect(lastPayload.data).toHaveLength(1);
        expect(lastPayload.siteId).toBe(E2E_PULL_SITE_ID);
        const firstItem = (lastPayload.data as Record<string, unknown>[])[0];
        expect(firstItem.category4S).toBe(category4S);
        assertDeviceItemMatchesDto(firstItem as Record<string, unknown>, category4S);
      },
    );
  });
});
