import { INestApplication } from '@nestjs/common';
import { EPermitPullWorker } from '../../../src/modules/e-permit/controllers/e-permit.pull.worker';
import { DigitalTrackingPullWorker } from '../../../src/modules/digital-tracking/controllers/digital-tracking.pull.worker';
import { VrTrainingPullWorker } from '../../../src/modules/vr-training/controllers/vr-training.pull.worker';
import { SpVendorService } from '../../../src/sp-vendor/sp-vendor.service';
import { QUEUE_MESSAGE_PATTERNS } from '../../../src/common/constants/message-patterns.constant';
import { CATEGORY_4S_SOFTWARE } from '../../../src/common/constants/category4s.constant';
import {
  createPullE2eApp,
  createMockRmqContext,
  getSoftwareInsertPayloads,
  buildMockEPermitSoftwareList,
  buildMockDigitalTrackingSoftwareList,
  buildMockVRTrainingSoftwareList,
  cleanupPullE2eData,
  assertSoftwareItemMatchesDto,
  E2E_PULL_SITE_ID,
} from './helpers/pull-e2e.helper';

const SOFTWARE_PULL_CONFIG: Array<{
  category4S: string;
  pattern: string;
  Worker: new (...args: any[]) => { handlePullData: (msg: any, ctx: any) => Promise<void> };
  buildList: (count: number, prefix?: string) => Record<string, unknown>[];
}> = [
  {
    category4S: CATEGORY_4S_SOFTWARE.E_PERMIT,
    pattern: QUEUE_MESSAGE_PATTERNS.E_PERMIT_PULL_DATA,
    Worker: EPermitPullWorker,
    buildList: buildMockEPermitSoftwareList,
  },
  {
    category4S: CATEGORY_4S_SOFTWARE.DIGITALISED_TRACKING_SYSTEM,
    pattern: QUEUE_MESSAGE_PATTERNS.DIGITALISED_TRACKING_SYSTEM_PULL_DATA,
    Worker: DigitalTrackingPullWorker,
    buildList: buildMockDigitalTrackingSoftwareList,
  },
  {
    category4S: CATEGORY_4S_SOFTWARE.VR_TRAINING,
    pattern: QUEUE_MESSAGE_PATTERNS.VR_TRAINING_PULL_DATA,
    Worker: VrTrainingPullWorker,
    buildList: buildMockVRTrainingSoftwareList,
  },
];

describe('Pull flow – software workers', () => {
  let app: INestApplication;
  let publishCalls: { pattern: string; payload: unknown }[];
  let getSoftwareDataSpy: jest.SpyInstance;

  beforeAll(async () => {
    const result = await createPullE2eApp();
    app = result.app;
    publishCalls = result.publishCalls;
    getSoftwareDataSpy = jest
      .spyOn(SpVendorService.prototype, 'getSoftwareData')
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
    getSoftwareDataSpy?.mockRestore();
    try {
      if (app) await cleanupPullE2eData(app);
    } finally {
      if (app) await app.close();
    }
  });

  async function runPull(): Promise<void> {
    const worker = app.get(EPermitPullWorker);
    const { context, ack } = createMockRmqContext();
    await worker.handlePullData(
      { siteId: E2E_PULL_SITE_ID, type: QUEUE_MESSAGE_PATTERNS.E_PERMIT_PULL_DATA },
      context,
    );
    expect(ack).toHaveBeenCalledTimes(1);
  }

  describe('happy path', () => {
    it('should fetch software from SP (mocked) and publish to SOFTWARE_INSERT_DATA with correct payload', async () => {
      const softwareList = buildMockEPermitSoftwareList(2);
      getSoftwareDataSpy.mockResolvedValueOnce({
        code: 10000,
        msg: 'success',
        data: {
          totalCount: 2,
          pageNum: 1,
          pageSize: 200,
          list: softwareList,
        },
      } as any);

      await runPull();

      const swPayloads = getSoftwareInsertPayloads(publishCalls);
      expect(swPayloads.length).toBeGreaterThanOrEqual(1);
      const lastPayload = swPayloads[swPayloads.length - 1];
      expect(lastPayload.category4S).toBe(CATEGORY_4S_SOFTWARE.E_PERMIT);
      expect(lastPayload.data).toHaveLength(2);
      expect(lastPayload.siteId).toBe(E2E_PULL_SITE_ID);
    });
  });

  describe('edge cases', () => {
    it('should ack and not publish when siteId is missing', async () => {
      const worker = app.get(EPermitPullWorker);
      const { context, ack } = createMockRmqContext();
      const beforeCalls = getSoftwareInsertPayloads(publishCalls).length;

      await worker.handlePullData(
        { siteId: undefined as any, type: QUEUE_MESSAGE_PATTERNS.E_PERMIT_PULL_DATA },
        context,
      );

      expect(ack).toHaveBeenCalledTimes(1);
      expect(getSoftwareInsertPayloads(publishCalls).length).toBe(beforeCalls);
    });

    it('should ack and not publish when siteId is null', async () => {
      const worker = app.get(EPermitPullWorker);
      const { context, ack } = createMockRmqContext();
      const beforeCalls = getSoftwareInsertPayloads(publishCalls).length;

      await worker.handlePullData(
        { siteId: null as any, type: QUEUE_MESSAGE_PATTERNS.E_PERMIT_PULL_DATA },
        context,
      );

      expect(ack).toHaveBeenCalledTimes(1);
      expect(getSoftwareInsertPayloads(publishCalls).length).toBe(beforeCalls);
    });

    it('should ack and not publish when siteId is empty string', async () => {
      const worker = app.get(EPermitPullWorker);
      const { context, ack } = createMockRmqContext();
      const beforeCalls = getSoftwareInsertPayloads(publishCalls).length;

      await worker.handlePullData(
        { siteId: '', type: QUEUE_MESSAGE_PATTERNS.E_PERMIT_PULL_DATA },
        context,
      );

      expect(ack).toHaveBeenCalledTimes(1);
      expect(getSoftwareInsertPayloads(publishCalls).length).toBe(beforeCalls);
    });

    it('should ack and not publish when getSoftwareData throws', async () => {
      getSoftwareDataSpy.mockRejectedValueOnce(new Error('SP API error'));
      const worker = app.get(EPermitPullWorker);
      const { context, ack } = createMockRmqContext();
      const beforeCalls = getSoftwareInsertPayloads(publishCalls).length;

      await worker.handlePullData(
        { siteId: E2E_PULL_SITE_ID, type: QUEUE_MESSAGE_PATTERNS.E_PERMIT_PULL_DATA },
        context,
      );

      expect(ack).toHaveBeenCalledTimes(1);
      expect(getSoftwareInsertPayloads(publishCalls).length).toBe(beforeCalls);
    });

    it('should ack and not publish when SP returns empty list', async () => {
      getSoftwareDataSpy.mockResolvedValueOnce({
        code: 10000,
        msg: 'success',
        data: { totalCount: 0, pageNum: 1, pageSize: 200, list: [] },
      } as any);

      const worker = app.get(EPermitPullWorker);
      const { context, ack } = createMockRmqContext();
      const beforeCalls = getSoftwareInsertPayloads(publishCalls).length;

      await worker.handlePullData(
        { siteId: E2E_PULL_SITE_ID, type: QUEUE_MESSAGE_PATTERNS.E_PERMIT_PULL_DATA },
        context,
      );

      expect(ack).toHaveBeenCalledTimes(1);
      expect(getSoftwareInsertPayloads(publishCalls).length).toBe(beforeCalls);
    });
  });

  describe('per category', () => {
    it.each(SOFTWARE_PULL_CONFIG)(
      'should publish one software item to SOFTWARE_INSERT_DATA for category $category4S',
      async ({ category4S, pattern, Worker, buildList }) => {
        const softwareList = buildList(1);
        getSoftwareDataSpy.mockResolvedValueOnce({
          code: 10000,
          msg: 'success',
          data: { totalCount: 1, pageNum: 1, pageSize: 200, list: softwareList },
        } as any);

        const worker = app.get(Worker);
        const { context, ack } = createMockRmqContext();
        await worker.handlePullData({ siteId: E2E_PULL_SITE_ID, type: pattern }, context);
        expect(ack).toHaveBeenCalledTimes(1);

        const payloads = getSoftwareInsertPayloads(publishCalls).filter((p) => p.category4S === category4S);
        expect(payloads.length).toBeGreaterThanOrEqual(1);
        const lastPayload = payloads[payloads.length - 1];
        expect(lastPayload.category4S).toBe(category4S);
        expect(lastPayload.data).toHaveLength(1);
        expect(lastPayload.siteId).toBe(E2E_PULL_SITE_ID);
        const firstItem = lastPayload.data[0] as Record<string, unknown>;
        assertSoftwareItemMatchesDto(firstItem, category4S);
      },
    );
  });
});
