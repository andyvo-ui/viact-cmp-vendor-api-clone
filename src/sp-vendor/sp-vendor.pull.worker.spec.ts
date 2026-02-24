import { InternalServerErrorException } from '@nestjs/common';
import { RmqContext } from '@nestjs/microservices';
import { Test, TestingModule } from '@nestjs/testing';
import { QUEUE_MESSAGE_PATTERNS } from '../common/constants/message-patterns.constant';
import { SpVendorPullService } from './sp-vendor-pull.service';
import { SpVendorPullWorker } from './sp-vendor.pull.worker';

function createMockRmqContext(): { context: RmqContext; ack: jest.Mock } {
  const ack = jest.fn();
  const channel = { ack };
  const context = {
    getChannelRef: () => channel,
    getMessage: () => ({}),
  } as unknown as RmqContext;
  return { context, ack };
}

describe('SpVendorPullWorker', () => {
  let worker: SpVendorPullWorker;
  let pullService: jest.Mocked<Pick<SpVendorPullService, 'handlePullMeasurements' | 'handlePullAlerts'>>;

  beforeEach(async () => {
    const mockPullService = {
      handlePullMeasurements: jest.fn().mockResolvedValue(undefined),
      handlePullAlerts: jest.fn().mockResolvedValue(undefined),
    };
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SpVendorPullWorker,
        {
          provide: SpVendorPullService,
          useValue: mockPullService,
        },
      ],
    }).compile();
    worker = module.get(SpVendorPullWorker);
    pullService = module.get(SpVendorPullService) as typeof mockPullService;
  });

  describe('onModuleInit', () => {
    it('should log initialization', () => {
      const logSpy = jest.spyOn(worker['logger'], 'log');
      worker.onModuleInit();
      expect(logSpy).toHaveBeenCalledWith('SP Vendor Pull Worker Controller initialized');
    });
  });

  describe('handlePullMeasurements', () => {
    it('should call service and ack message when siteId is provided', async () => {
      const { context, ack } = createMockRmqContext();
      const payload = {
        type: QUEUE_MESSAGE_PATTERNS.SP_VENDOR_PULL_MEASUREMENT,
        siteId: 'site-1',
      };
      await worker.handlePullMeasurements(payload, context);
      expect(pullService.handlePullMeasurements).toHaveBeenCalledWith('site-1');
      expect(ack).toHaveBeenCalledTimes(1);
    });

    it('should ack and not call service when siteId is missing', async () => {
      const { context, ack } = createMockRmqContext();
      const payload = {
        type: QUEUE_MESSAGE_PATTERNS.SP_VENDOR_PULL_MEASUREMENT,
        siteId: '',
      };
      await worker.handlePullMeasurements(payload, context);
      expect(pullService.handlePullMeasurements).not.toHaveBeenCalled();
      expect(ack).toHaveBeenCalledTimes(1);
    });

    it('should ack message when service throws', async () => {
      pullService.handlePullMeasurements.mockRejectedValueOnce(new Error('vendor error'));
      const { context, ack } = createMockRmqContext();
      const payload = {
        type: QUEUE_MESSAGE_PATTERNS.SP_VENDOR_PULL_MEASUREMENT,
        siteId: 'site-1',
      };
      await worker.handlePullMeasurements(payload, context);
      expect(ack).toHaveBeenCalledTimes(1);
    });
  });

  describe('handlePullAlerts', () => {
    it('should call service and ack message when siteId is provided', async () => {
      const { context, ack } = createMockRmqContext();
      const payload = {
        type: QUEUE_MESSAGE_PATTERNS.SP_VENDOR_PULL_ALERT,
        siteId: 'site-2',
      };
      await worker.handlePullAlerts(payload, context);
      expect(pullService.handlePullAlerts).toHaveBeenCalledWith('site-2');
      expect(ack).toHaveBeenCalledTimes(1);
    });

    it('should ack and not call service when siteId is missing', async () => {
      const { context, ack } = createMockRmqContext();
      const payload = {
        type: QUEUE_MESSAGE_PATTERNS.SP_VENDOR_PULL_ALERT,
        siteId: undefined as unknown as string,
      };
      await worker.handlePullAlerts(payload, context);
      expect(pullService.handlePullAlerts).not.toHaveBeenCalled();
      expect(ack).toHaveBeenCalledTimes(1);
    });

    it('should ack message when service throws', async () => {
      pullService.handlePullAlerts.mockRejectedValueOnce(new Error('vendor error'));
      const { context, ack } = createMockRmqContext();
      const payload = {
        type: QUEUE_MESSAGE_PATTERNS.SP_VENDOR_PULL_ALERT,
        siteId: 'site-2',
      };
      await worker.handlePullAlerts(payload, context);
      expect(ack).toHaveBeenCalledTimes(1);
    });
  });
});
