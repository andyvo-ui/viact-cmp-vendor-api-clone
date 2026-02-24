import { InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { QUEUE_MESSAGE_PATTERNS } from '../common/constants/message-patterns.constant';
import {
  CATEGORY_4S_IOT_DEVICE,
  CATEGORY_4S_SOFTWARE,
} from '../common/constants/category4s.constant';
import { SitesService } from '../modules/sites/sites.service';
import { SpVendorService } from './sp-vendor.service';
import { SpVendorPullService } from './sp-vendor-pull.service';
import {
  SpVendorMeasurementsResponseDataDto,
  SpVendorMeasurementDto,
  SpVendorMeasurementFieldDto,
  SpVendorMeasurementAdditionalPropertiesDto,
} from './dto/sp-vendor-measurement.dto';
import { SpVendorAlertDto } from './dto/sp-vendor-alert.dto';
import { SpVendorDevicesResponseDataDto } from './dto/sp-vendor-device.dto';
import { SpVendorSoftwareResponseDataDto } from './dto/sp-vendor-software.dto';
import { SP_PULL_SYNC_KEYS } from './constants/sp-vendor-sync-keys.constant';

const SITE_ID = 'test-site';
const VENDOR_CONFIG = {
  baseUrl: 'https://vendor.example',
  oauth2Url: 'https://oauth.example',
  clientId: 'client',
  clientSecret: 'secret',
};

function buildMeasurementData(overrides: Partial<SpVendorMeasurementsResponseDataDto> = {}): SpVendorMeasurementsResponseDataDto {
  return {
    totalCount: 1,
    pageNum: 1,
    pageSize: 200,
    list: [
      new SpVendorMeasurementDto({
        category4S: CATEGORY_4S_IOT_DEVICE.AI_MONITORING,
        siteId: SITE_ID,
        deviceSn: 'sn1',
        pushAt: '2025-01-01T00:00:00Z',
        measurements: [
          new SpVendorMeasurementFieldDto({
            metricType: 'heartRate',
            dataType: 'number',
            value: 72,
            observedAt: '2025-01-01T00:00:00Z',
          }),
        ],
      }),
    ],
    ...overrides,
  };
}

function buildAlertList(category4S: string, count = 1): SpVendorAlertDto[] {
  const alert = Object.create(SpVendorAlertDto.prototype);
  alert.category4S = category4S;
  alert.siteId = SITE_ID;
  alert.deviceSn = 'sn1';
  alert.pushAt = '2025-01-01T00:00:00Z';
  alert.alertProperties = {
    alertId: 'a1',
    alertStatus: 0,
    alertType: 'test',
    alertLevel: 0,
    alertMessage: { 'en-HK': 'Test' },
    alertTime: '2025-01-01T00:00:00Z',
    alertNum: 1,
  };
  alert.toCMPAlert = jest.fn().mockReturnValue({});
  alert.toEPermitAlert = jest.fn().mockReturnValue({});
  alert.toSmartMonitoringAlert = jest.fn().mockReturnValue({});
  alert.toConfinedSpaceAlert = jest.fn().mockReturnValue({});
  return Array.from({ length: count }, () => ({ ...alert }));
}

describe('SpVendorPullService', () => {
  let service: SpVendorPullService;
  let sitesService: jest.Mocked<
    Pick<SitesService, 'getVendorKeysBySite' | 'getLastSyncedAtForType' | 'updateLastSyncedAtForType'>
  >;
  let messageBroker: { publish: jest.Mock };
  let getMeasurementsSpy: jest.SpyInstance;
  let getAlertsSpy: jest.SpyInstance;
  let getDevicesSpy: jest.SpyInstance;
  let getSoftwareDataSpy: jest.SpyInstance;

  beforeEach(async () => {
    messageBroker = { publish: jest.fn() };
    const mockSitesService = {
      getVendorKeysBySite: jest.fn().mockResolvedValue(VENDOR_CONFIG),
      getLastSyncedAtForType: jest.fn().mockResolvedValue(null),
      updateLastSyncedAtForType: jest.fn().mockResolvedValue(undefined),
    };
    const mockConfigService = {
      get: jest.fn((key: string, defaultValue?: unknown) => {
        if (key === 'SP_PULL_PAGE_SIZE') return 200;
        if (key === 'SP_PULL_USE_MOCK') return 'false';
        return defaultValue;
      }),
    };
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SpVendorPullService,
        { provide: SitesService, useValue: mockSitesService },
        { provide: 'MESSAGE_BROKER', useValue: messageBroker },
        { provide: ConfigService, useValue: mockConfigService },
      ],
    }).compile();
    service = module.get(SpVendorPullService);
    sitesService = module.get(SitesService) as typeof mockSitesService;
    getMeasurementsSpy = jest.spyOn(SpVendorService.prototype, 'getMeasurements');
    getAlertsSpy = jest.spyOn(SpVendorService.prototype, 'getAlerts');
    getDevicesSpy = jest.spyOn(SpVendorService.prototype, 'getDevices');
    getSoftwareDataSpy = jest.spyOn(SpVendorService.prototype, 'getSoftwareData');
  });

  afterEach(() => {
    getMeasurementsSpy?.mockRestore();
    getAlertsSpy?.mockRestore();
    getDevicesSpy?.mockRestore();
    getSoftwareDataSpy?.mockRestore();
  });

  describe('handlePullMeasurements', () => {
    it('should throw when site vendor config is not found', async () => {
      sitesService.getVendorKeysBySite.mockResolvedValueOnce(null as any);
      await expect(service.handlePullMeasurements(SITE_ID)).rejects.toThrow(/keys not found/);
      expect(getMeasurementsSpy).not.toHaveBeenCalled();
    });

    it('should fetch one page, publish by category, and update lastSynced', async () => {
      const data = buildMeasurementData({ totalCount: 1, pageNum: 1, pageSize: 200 });
      getMeasurementsSpy.mockResolvedValueOnce({ data });
      await service.handlePullMeasurements(SITE_ID);
      expect(getMeasurementsSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          siteId: SITE_ID,
          pageNum: 1,
          pageSize: 200,
        }),
        expect.any(Object),
      );
      expect(messageBroker.publish).toHaveBeenCalledWith(
        QUEUE_MESSAGE_PATTERNS.AI_MONITORING_MEASUREMENT,
        expect.objectContaining({
          type: 'measurement',
          siteId: SITE_ID,
          data: expect.any(Array),
        }),
      );
      expect(messageBroker.publish).toHaveBeenCalledWith(
        QUEUE_MESSAGE_PATTERNS.UPDATE_DEVICE_LATEST_MEASUREMENTS,
        expect.any(Object),
      );
      expect(sitesService.updateLastSyncedAtForType).toHaveBeenCalledWith(
        SITE_ID,
        SP_PULL_SYNC_KEYS.MEASUREMENTS,
        expect.any(Date),
      );
    });

    it('should publish measurements to correct queue per category4S when multiple categories in one page', async () => {
      const aiMeasurement = new SpVendorMeasurementDto({
        category4S: CATEGORY_4S_IOT_DEVICE.AI_MONITORING,
        siteId: SITE_ID,
        deviceSn: 'ai-sn1',
        pushAt: '2025-01-01T00:00:00Z',
        measurements: [
          new SpVendorMeasurementFieldDto({
            metricType: 'heartRate',
            dataType: 'number',
            value: 72,
            observedAt: '2025-01-01T00:00:00Z',
          }),
        ],
      });
      const towerCraneMeasurement = new SpVendorMeasurementDto({
        category4S: CATEGORY_4S_IOT_DEVICE.TOWER_CRANE,
        siteId: SITE_ID,
        deviceSn: 'tc-sn1',
        pushAt: '2025-01-01T00:00:00Z',
        measurements: [
          new SpVendorMeasurementFieldDto({
            metricType: 'angle',
            dataType: 'number',
            value: 90,
            observedAt: '2025-01-01T00:00:00Z',
          }),
        ],
      });
      const data: SpVendorMeasurementsResponseDataDto = {
        totalCount: 2,
        pageNum: 1,
        pageSize: 200,
        list: [aiMeasurement, towerCraneMeasurement],
      };
      getMeasurementsSpy.mockResolvedValueOnce({ data });
      await service.handlePullMeasurements(SITE_ID);
      const measurementPublishCalls = (messageBroker.publish as jest.Mock).mock.calls.filter(
        (c: unknown[]) => String(c[0]).includes('measurement') && c[0] !== QUEUE_MESSAGE_PATTERNS.UPDATE_DEVICE_LATEST_MEASUREMENTS,
      );
      expect(measurementPublishCalls).toHaveLength(2);
      const aiPublish = measurementPublishCalls.find(
        (c: unknown[]) => c[0] === QUEUE_MESSAGE_PATTERNS.AI_MONITORING_MEASUREMENT,
      );
      const towerCranePublish = measurementPublishCalls.find(
        (c: unknown[]) => c[0] === QUEUE_MESSAGE_PATTERNS.TOWER_CRANE_MEASUREMENT,
      );
      expect(aiPublish).toBeDefined();
      expect(aiPublish[1]).toMatchObject({ type: 'measurement', siteId: SITE_ID });
      expect(aiPublish[1].data).toHaveLength(1);
      expect(aiPublish[1].data[0]).toMatchObject({ deviceSn: 'ai-sn1' });
      expect(towerCranePublish).toBeDefined();
      expect(towerCranePublish[1]).toMatchObject({ type: 'measurement', siteId: SITE_ID });
      expect(towerCranePublish[1].data).toHaveLength(1);
      expect(towerCranePublish[1].data[0]).toMatchObject({ deviceSn: 'tc-sn1' });
      const updateLatestCalls = (messageBroker.publish as jest.Mock).mock.calls.filter(
        (c: unknown[]) => c[0] === QUEUE_MESSAGE_PATTERNS.UPDATE_DEVICE_LATEST_MEASUREMENTS,
      );
      expect(updateLatestCalls).toHaveLength(2);
      const latestPayloads = updateLatestCalls.map((c: unknown[]) => c[1]) as { data?: { category4S?: string }[] }[];
      expect(latestPayloads.some((p) => p.data?.some((d) => d.category4S === CATEGORY_4S_IOT_DEVICE.AI_MONITORING))).toBe(true);
      expect(latestPayloads.some((p) => p.data?.some((d) => d.category4S === CATEGORY_4S_IOT_DEVICE.TOWER_CRANE))).toBe(true);
    });

    it('should paginate when totalCount exceeds pageSize', async () => {
      const page1 = buildMeasurementData({
        totalCount: 250,
        pageNum: 1,
        pageSize: 200,
        list: [
          new SpVendorMeasurementDto({
            category4S: CATEGORY_4S_IOT_DEVICE.TOWER_CRANE,
            siteId: SITE_ID,
            deviceSn: 'sn1',
            pushAt: '2025-01-01T00:00:00Z',
            measurements: [
              new SpVendorMeasurementFieldDto({
                metricType: 'angle',
                dataType: 'number',
                value: 90,
                observedAt: '2025-01-01T00:00:00Z',
              }),
            ],
          }),
        ],
      });
      const page2 = buildMeasurementData({
        totalCount: 250,
        pageNum: 2,
        pageSize: 200,
        list: [
          new SpVendorMeasurementDto({
            category4S: CATEGORY_4S_IOT_DEVICE.TOWER_CRANE,
            siteId: SITE_ID,
            deviceSn: 'sn2',
            pushAt: '2025-01-01T00:00:00Z',
            measurements: [
              new SpVendorMeasurementFieldDto({
                metricType: 'angle',
                dataType: 'number',
                value: 45,
                observedAt: '2025-01-01T00:00:00Z',
              }),
            ],
          }),
        ],
      });
      getMeasurementsSpy.mockResolvedValueOnce({ data: page1 }).mockResolvedValueOnce({ data: page2 });
      await service.handlePullMeasurements(SITE_ID);
      expect(getMeasurementsSpy).toHaveBeenCalledTimes(2);
      expect(getMeasurementsSpy).toHaveBeenNthCalledWith(
        1,
        expect.objectContaining({ pageNum: 1 }),
        expect.any(Object),
      );
      expect(getMeasurementsSpy).toHaveBeenNthCalledWith(
        2,
        expect.objectContaining({ pageNum: 2 }),
        expect.any(Object),
      );
      expect(messageBroker.publish).toHaveBeenCalledWith(
        QUEUE_MESSAGE_PATTERNS.TOWER_CRANE_MEASUREMENT,
        expect.any(Object),
      );
    });

    it('should skip category with no queue pattern and log warn', async () => {
      const data = buildMeasurementData({
        list: [
          new SpVendorMeasurementDto({
            category4S: CATEGORY_4S_IOT_DEVICE.MEWP,
            siteId: SITE_ID,
            deviceSn: 'sn1',
            pushAt: '2025-01-01T00:00:00Z',
            measurements: [
              new SpVendorMeasurementFieldDto({
                metricType: 'load',
                dataType: 'number',
                value: 100,
                observedAt: '2025-01-01T00:00:00Z',
              }),
            ],
          }),
        ],
      });
      getMeasurementsSpy.mockResolvedValueOnce({ data });
      const warnSpy = jest.spyOn(service['logger'], 'warn');
      await service.handlePullMeasurements(SITE_ID);
      expect(warnSpy).toHaveBeenCalledWith(
        expect.stringContaining('No queue pattern found for category4S'),
      );
      const measurementPublishCalls = (messageBroker.publish as jest.Mock).mock.calls.filter(
        (c: unknown[]) => c[0] !== QUEUE_MESSAGE_PATTERNS.UPDATE_DEVICE_LATEST_MEASUREMENTS,
      );
      expect(measurementPublishCalls.filter((c: unknown[]) => String(c[0]).includes('measurement'))).toHaveLength(0);
    });

    it('should not publish when transformed measurements list is empty', async () => {
      const data = buildMeasurementData({
        list: [
          new SpVendorMeasurementDto({
            category4S: CATEGORY_4S_IOT_DEVICE.AI_MONITORING,
            siteId: SITE_ID,
            deviceSn: 'sn1',
            pushAt: '2025-01-01T00:00:00Z',
            measurements: [],
          }),
        ],
      });
      getMeasurementsSpy.mockResolvedValueOnce({ data });
      await service.handlePullMeasurements(SITE_ID);
      expect(messageBroker.publish).not.toHaveBeenCalled();
    });

    it('transformMeasurements: flattens measurements and additionalMeasurements with isAdditionalMeasurement and unit', async () => {
      const measurement = new SpVendorMeasurementDto({
        category4S: CATEGORY_4S_IOT_DEVICE.AI_MONITORING,
        siteId: SITE_ID,
        deviceSn: 'sn-flat',
        pushAt: '2025-01-01T00:00:00Z',
        measurements: [
          new SpVendorMeasurementFieldDto({
            metricType: 'heartRate',
            dataType: 'number',
            value: 80,
            unit: '/min',
            observedAt: '2025-01-01T10:00:00Z',
          }),
        ],
        additionalMeasurements: [
          new SpVendorMeasurementFieldDto({
            metricType: 'temp',
            dataType: 'number',
            value: 36.5,
            unit: '°C',
            observedAt: '2025-01-01T10:01:00Z',
          }),
        ],
      });
      const data: SpVendorMeasurementsResponseDataDto = {
        totalCount: 1,
        pageNum: 1,
        pageSize: 200,
        list: [measurement],
      };
      getMeasurementsSpy.mockResolvedValueOnce({ data });
      await service.handlePullMeasurements(SITE_ID);
      const measurementCall = (messageBroker.publish as jest.Mock).mock.calls.find(
        (c: unknown[]) => c[0] === QUEUE_MESSAGE_PATTERNS.AI_MONITORING_MEASUREMENT,
      );
      expect(measurementCall[1].data).toHaveLength(2);
      expect(measurementCall[1].data[0]).toMatchObject({
        siteId: SITE_ID,
        deviceSn: 'sn-flat',
        pushTime: '2025-01-01T00:00:00Z',
        observedAt: '2025-01-01T10:00:00Z',
        isAdditionalMeasurement: false,
        measurement: { type: 'heartRate', dataType: 'number', value: '80', unit: '/min' },
      });
      expect(measurementCall[1].data[1]).toMatchObject({
        isAdditionalMeasurement: true,
        observedAt: '2025-01-01T10:01:00Z',
        measurement: { type: 'temp', value: '36.5', unit: '°C' },
      });
    });

    it('transformMeasurements: stringifies object value and includes metadata from additionalProperties', async () => {
      const measurement = new SpVendorMeasurementDto({
        category4S: CATEGORY_4S_IOT_DEVICE.LOCK_KEY,
        siteId: SITE_ID,
        cicSiteId: 1001,
        deviceSn: 'sn-meta',
        pushAt: '2025-01-01T00:00:00Z',
        measurements: [
          new SpVendorMeasurementFieldDto({
            metricType: 'position',
            dataType: 'object',
            value: { lat: 22.3, lng: 114.2 },
            observedAt: '2025-01-01T10:00:00Z',
          }),
        ],
        additionalProperties: new SpVendorMeasurementAdditionalPropertiesDto({
          coordinateSystem: 'WGS-84',
          zoneId: 'zone-1',
          imageUrl: 'https://example.com/photo.jpeg',
        }),
      });
      const data: SpVendorMeasurementsResponseDataDto = {
        totalCount: 1,
        pageNum: 1,
        pageSize: 200,
        list: [measurement],
      };
      getMeasurementsSpy.mockResolvedValueOnce({ data });
      await service.handlePullMeasurements(SITE_ID);
      const measurementCall = (messageBroker.publish as jest.Mock).mock.calls.find(
        (c: unknown[]) => c[0] === QUEUE_MESSAGE_PATTERNS.LOCK_KEY_MEASUREMENT,
      );
      expect(measurementCall[1].data).toHaveLength(1);
      expect(measurementCall[1].data[0].measurement.value).toBe('{"lat":22.3,"lng":114.2}');
      expect(measurementCall[1].data[0].metadata).toEqual({
        coordinateSystem: 'WGS-84',
        zoneId: 'zone-1',
        imageUrl: 'https://example.com/photo.jpeg',
      });
      expect(measurementCall[1].data[0].cicSiteId).toBe(1001);
    });
  });

  describe('handlePullAlerts', () => {
    it('should throw when site vendor config is not found', async () => {
      sitesService.getVendorKeysBySite.mockResolvedValueOnce(null as any);
      await expect(service.handlePullAlerts(SITE_ID)).rejects.toThrow(InternalServerErrorException);
      expect(getAlertsSpy).not.toHaveBeenCalled();
    });

    it('should fetch one page of alerts and publish by category', async () => {
      const alerts = buildAlertList(CATEGORY_4S_IOT_DEVICE.MEWP, 1);
      getAlertsSpy.mockResolvedValueOnce({
        data: { list: alerts, totalCount: 1, pageNum: 1, pageSize: 200 },
      });
      await service.handlePullAlerts(SITE_ID);
      expect(getAlertsSpy).toHaveBeenCalledWith(
        expect.objectContaining({ siteId: SITE_ID, pageNum: 1, pageSize: 200 }),
        expect.any(Object),
      );
      expect(messageBroker.publish).toHaveBeenCalledWith(
        QUEUE_MESSAGE_PATTERNS.MEWP_ALERT,
        expect.objectContaining({ type: 'alert', siteId: SITE_ID, data: expect.any(Array) }),
      );
      expect(sitesService.updateLastSyncedAtForType).toHaveBeenCalledWith(
        SITE_ID,
        SP_PULL_SYNC_KEYS.ALERTS,
        expect.any(Date),
      );
    });

    it('should fetch and publish all pages when SP returns alerts on more than one page', async () => {
      const pageSize = 200;
      const page1Alerts = buildAlertList(CATEGORY_4S_IOT_DEVICE.MEWP, pageSize);
      const page2Alerts = buildAlertList(CATEGORY_4S_IOT_DEVICE.MEWP, 50);
      getAlertsSpy
        .mockResolvedValueOnce({
          data: { list: page1Alerts, totalCount: 250, pageNum: 1, pageSize },
        })
        .mockResolvedValueOnce({
          data: { list: page2Alerts, totalCount: 250, pageNum: 2, pageSize },
        })
        .mockResolvedValueOnce({
          data: { list: [], totalCount: 250, pageNum: 3, pageSize },
        });
      await service.handlePullAlerts(SITE_ID);
      expect(getAlertsSpy).toHaveBeenCalledTimes(3);
      expect(getAlertsSpy).toHaveBeenNthCalledWith(
        1,
        expect.objectContaining({ pageNum: 1, pageSize }),
        expect.any(Object),
      );
      expect(getAlertsSpy).toHaveBeenNthCalledWith(
        2,
        expect.objectContaining({ pageNum: 2, pageSize }),
        expect.any(Object),
      );
      expect(getAlertsSpy).toHaveBeenNthCalledWith(
        3,
        expect.objectContaining({ pageNum: 3, pageSize }),
        expect.any(Object),
      );
      const mewpPublishes = (messageBroker.publish as jest.Mock).mock.calls.filter(
        (c: unknown[]) => c[0] === QUEUE_MESSAGE_PATTERNS.MEWP_ALERT,
      );
      expect(mewpPublishes).toHaveLength(2);
      expect(mewpPublishes[0][1].data).toHaveLength(pageSize);
      expect(mewpPublishes[1][1].data).toHaveLength(50);
      expect(sitesService.updateLastSyncedAtForType).toHaveBeenCalledWith(
        SITE_ID,
        SP_PULL_SYNC_KEYS.ALERTS,
        expect.any(Date),
      );
    });

    it('should publish alerts to correct queue per category4S when multiple categories in one page', async () => {
      const mewpAlerts = buildAlertList(CATEGORY_4S_IOT_DEVICE.MEWP, 2);
      const ePermitAlerts = buildAlertList(CATEGORY_4S_SOFTWARE.E_PERMIT, 1);
      getAlertsSpy.mockResolvedValueOnce({
        data: {
          list: [...mewpAlerts, ...ePermitAlerts],
          totalCount: 3,
          pageNum: 1,
          pageSize: 200,
        },
      });
      await service.handlePullAlerts(SITE_ID);
      const alertPublishCalls = (messageBroker.publish as jest.Mock).mock.calls;
      const mewpPublish = alertPublishCalls.find(
        (c: unknown[]) => c[0] === QUEUE_MESSAGE_PATTERNS.MEWP_ALERT,
      );
      const ePermitPublish = alertPublishCalls.find(
        (c: unknown[]) => c[0] === QUEUE_MESSAGE_PATTERNS.E_PERMIT_ALERT,
      );
      expect(mewpPublish).toBeDefined();
      expect(mewpPublish[1]).toMatchObject({ type: 'alert', siteId: SITE_ID });
      expect(mewpPublish[1].data).toHaveLength(2);
      expect(ePermitPublish).toBeDefined();
      expect(ePermitPublish[1]).toMatchObject({ type: 'alert', siteId: SITE_ID });
      expect(ePermitPublish[1].data).toHaveLength(1);
    });

    it('should skip category with no queue pattern for alerts', async () => {
      const alerts = buildAlertList('unknown-category', 1);
      getAlertsSpy.mockResolvedValueOnce({
        data: { list: alerts, totalCount: 1, pageNum: 1, pageSize: 200 },
      });
      const warnSpy = jest.spyOn(service['logger'], 'warn');
      await service.handlePullAlerts(SITE_ID);
      expect(warnSpy).toHaveBeenCalledWith(
        expect.stringContaining('No queue pattern found for category4S'),
      );
    });

    it('transformAlerts: calls toEPermitAlert for E_PERMIT and publishes result', async () => {
      const ePermitAlert = buildAlertList(CATEGORY_4S_SOFTWARE.E_PERMIT, 1)[0];
      const ePermitPayload = { ePermitAlert: true, siteId: SITE_ID };
      ePermitAlert.toEPermitAlert = jest.fn().mockReturnValue(ePermitPayload);
      getAlertsSpy.mockResolvedValueOnce({
        data: { list: [ePermitAlert], totalCount: 1, pageNum: 1, pageSize: 200 },
      });
      await service.handlePullAlerts(SITE_ID);
      expect(ePermitAlert.toEPermitAlert).toHaveBeenCalledTimes(1);
      expect(messageBroker.publish).toHaveBeenCalledWith(
        QUEUE_MESSAGE_PATTERNS.E_PERMIT_ALERT,
        expect.objectContaining({ type: 'alert', siteId: SITE_ID, data: [ePermitPayload] }),
      );
    });

    it('transformAlerts: calls toSmartMonitoringAlert for SMART_MONITORING_DEVICE and publishes result', async () => {
      const smartAlert = buildAlertList(CATEGORY_4S_IOT_DEVICE.SMART_MONITORING_DEVICE, 1)[0];
      const smartPayload = { smartMonitoring: true };
      smartAlert.toSmartMonitoringAlert = jest.fn().mockReturnValue(smartPayload);
      getAlertsSpy.mockResolvedValueOnce({
        data: { list: [smartAlert], totalCount: 1, pageNum: 1, pageSize: 200 },
      });
      await service.handlePullAlerts(SITE_ID);
      expect(smartAlert.toSmartMonitoringAlert).toHaveBeenCalledTimes(1);
      expect(messageBroker.publish).toHaveBeenCalledWith(
        QUEUE_MESSAGE_PATTERNS.SMART_MONITORING_DEVICE_ALERT,
        expect.objectContaining({ type: 'alert', siteId: SITE_ID, data: [smartPayload] }),
      );
    });

    it('transformAlerts: calls toConfinedSpaceAlert for CONFINED_SPACE and publishes result', async () => {
      const confinedAlert = buildAlertList(CATEGORY_4S_IOT_DEVICE.CONFINED_SPACE, 1)[0];
      const confinedPayload = { confinedSpace: true };
      confinedAlert.toConfinedSpaceAlert = jest.fn().mockReturnValue(confinedPayload);
      getAlertsSpy.mockResolvedValueOnce({
        data: { list: [confinedAlert], totalCount: 1, pageNum: 1, pageSize: 200 },
      });
      await service.handlePullAlerts(SITE_ID);
      expect(confinedAlert.toConfinedSpaceAlert).toHaveBeenCalledTimes(1);
      expect(messageBroker.publish).toHaveBeenCalledWith(
        QUEUE_MESSAGE_PATTERNS.CONFINED_SPACE_ALERT,
        expect.objectContaining({ type: 'alert', siteId: SITE_ID, data: [confinedPayload] }),
      );
    });

    it('transformAlerts: calls toCMPAlert for other category4S (e.g. MEWP) and publishes result', async () => {
      const mewpAlert = buildAlertList(CATEGORY_4S_IOT_DEVICE.MEWP, 1)[0];
      const cmpPayload = { cmpAlert: true };
      mewpAlert.toCMPAlert = jest.fn().mockReturnValue(cmpPayload);
      getAlertsSpy.mockResolvedValueOnce({
        data: { list: [mewpAlert], totalCount: 1, pageNum: 1, pageSize: 200 },
      });
      await service.handlePullAlerts(SITE_ID);
      expect(mewpAlert.toCMPAlert).toHaveBeenCalledTimes(1);
      expect(messageBroker.publish).toHaveBeenCalledWith(
        QUEUE_MESSAGE_PATTERNS.MEWP_ALERT,
        expect.objectContaining({ type: 'alert', siteId: SITE_ID, data: [cmpPayload] }),
      );
    });
  });

  describe('handlePullDevices', () => {
    it('should throw when site vendor config is not found', async () => {
      sitesService.getVendorKeysBySite.mockResolvedValueOnce(null as any);
      const processFn = jest.fn();
      await expect(
        service.handlePullDevices(SITE_ID, CATEGORY_4S_IOT_DEVICE.MEWP, processFn),
      ).rejects.toThrow(InternalServerErrorException);
      expect(getDevicesSpy).not.toHaveBeenCalled();
    });

    it('should call processFn for each page and update lastSynced', async () => {
      const syncKey = `${CATEGORY_4S_IOT_DEVICE.MEWP}.devices`;
      const page1: SpVendorDevicesResponseDataDto = {
        totalCount: 1,
        pageNum: 1,
        pageSize: 200,
        list: [],
      };
      page1.list = [{ deviceSn: 'd1', category4S: CATEGORY_4S_IOT_DEVICE.MEWP }] as any;
      getDevicesSpy.mockResolvedValueOnce({ data: page1 });
      const processFn = jest.fn();
      await service.handlePullDevices(SITE_ID, CATEGORY_4S_IOT_DEVICE.MEWP, processFn);
      expect(processFn).toHaveBeenCalledWith(page1, SITE_ID);
      expect(sitesService.updateLastSyncedAtForType).toHaveBeenCalledWith(
        SITE_ID,
        syncKey,
        expect.any(Date),
      );
    });

    it('should pass only devices for the requested category4S to processFn and use correct sync key', async () => {
      const category4S = CATEGORY_4S_IOT_DEVICE.TOWER_CRANE;
      const syncKey = `${category4S}.devices`;
      const page1: SpVendorDevicesResponseDataDto = {
        totalCount: 2,
        pageNum: 1,
        pageSize: 200,
        list: [
          { deviceSn: 'tc-1', category4S } as any,
          { deviceSn: 'tc-2', category4S } as any,
        ],
      };
      getDevicesSpy.mockResolvedValueOnce({ data: page1 });
      const processFn = jest.fn();
      await service.handlePullDevices(SITE_ID, category4S, processFn);
      expect(processFn).toHaveBeenCalledTimes(1);
      const [dataPassed, siteIdPassed] = processFn.mock.calls[0];
      expect(siteIdPassed).toBe(SITE_ID);
      expect(dataPassed.list).toHaveLength(2);
      expect(dataPassed.list.every((d: { category4S: string }) => d.category4S === category4S)).toBe(true);
      expect(dataPassed.list.map((d: { deviceSn: string }) => d.deviceSn)).toEqual(['tc-1', 'tc-2']);
      expect(sitesService.updateLastSyncedAtForType).toHaveBeenCalledWith(
        SITE_ID,
        syncKey,
        expect.any(Date),
      );
    });

    it('should not call processFn when first page list is empty', async () => {
      const page1: SpVendorDevicesResponseDataDto = {
        totalCount: 0,
        pageNum: 1,
        pageSize: 200,
        list: [],
      };
      getDevicesSpy.mockResolvedValueOnce({ data: page1 });
      const processFn = jest.fn();
      await service.handlePullDevices(SITE_ID, CATEGORY_4S_IOT_DEVICE.MEWP, processFn);
      expect(processFn).not.toHaveBeenCalled();
      expect(sitesService.updateLastSyncedAtForType).toHaveBeenCalled();
    });

    it('should fetch and process all pages when SP returns devices on more than one page', async () => {
      const category4S = CATEGORY_4S_IOT_DEVICE.MEWP;
      const page1: SpVendorDevicesResponseDataDto = {
        totalCount: 250,
        pageNum: 1,
        pageSize: 200,
        list: Array.from({ length: 200 }, (_, i) => ({
          deviceSn: `d-p1-${i}`,
          category4S,
        })) as any,
      };
      const page2: SpVendorDevicesResponseDataDto = {
        totalCount: 250,
        pageNum: 2,
        pageSize: 200,
        list: Array.from({ length: 50 }, (_, i) => ({
          deviceSn: `d-p2-${i}`,
          category4S,
        })) as any,
      };
      getDevicesSpy
        .mockResolvedValueOnce({ data: page1 })
        .mockResolvedValueOnce({ data: page2 });
      const processFn = jest.fn();
      await service.handlePullDevices(SITE_ID, category4S, processFn);
      expect(getDevicesSpy).toHaveBeenCalledTimes(2);
      expect(getDevicesSpy).toHaveBeenNthCalledWith(
        1,
        expect.objectContaining({ pageNum: 1, pageSize: 200 }),
      );
      expect(getDevicesSpy).toHaveBeenNthCalledWith(
        2,
        expect.objectContaining({ pageNum: 2, pageSize: 200 }),
      );
      expect(processFn).toHaveBeenCalledTimes(2);
      expect(processFn).toHaveBeenNthCalledWith(1, page1, SITE_ID);
      expect(processFn).toHaveBeenNthCalledWith(2, page2, SITE_ID);
      expect(sitesService.updateLastSyncedAtForType).toHaveBeenCalledWith(
        SITE_ID,
        `${category4S}.devices`,
        expect.any(Date),
      );
    });
  });

  describe('handlePullSoftwareData', () => {
    it('should throw when site vendor config is not found', async () => {
      sitesService.getVendorKeysBySite.mockResolvedValueOnce(null as any);
      const processFn = jest.fn();
      await expect(
        service.handlePullSoftwareData(SITE_ID, 'e-permit' as any, processFn),
      ).rejects.toThrow(InternalServerErrorException);
      expect(getSoftwareDataSpy).not.toHaveBeenCalled();
    });

    it('should call processFn when list has items and update lastSynced', async () => {
      const page1: SpVendorSoftwareResponseDataDto = {
        totalCount: 1,
        pageNum: 1,
        pageSize: 200,
        list: [{ category4S: 'e-permit', siteId: SITE_ID }] as any,
      };
      getSoftwareDataSpy.mockResolvedValueOnce({ data: page1 });
      const processFn = jest.fn();
      await service.handlePullSoftwareData(SITE_ID, 'e-permit' as any, processFn);
      expect(processFn).toHaveBeenCalledWith(page1, SITE_ID);
      expect(sitesService.updateLastSyncedAtForType).toHaveBeenCalledWith(
        SITE_ID,
        'e-permit.software',
        expect.any(Date),
      );
    });

    it('should not call processFn when first page list is empty', async () => {
      const page1: SpVendorSoftwareResponseDataDto = {
        totalCount: 0,
        pageNum: 1,
        pageSize: 200,
        list: [],
      };
      getSoftwareDataSpy.mockResolvedValueOnce({ data: page1 });
      const processFn = jest.fn();
      await service.handlePullSoftwareData(SITE_ID, 'e-permit' as any, processFn);
      expect(processFn).not.toHaveBeenCalled();
    });

    it('should fetch and process all pages when SP returns software data on more than one page', async () => {
      const category4S = 'e-permit';
      const page1: SpVendorSoftwareResponseDataDto = {
        totalCount: 250,
        pageNum: 1,
        pageSize: 200,
        list: Array.from({ length: 200 }, (_, i) => ({ category4S, siteId: SITE_ID, id: `p1-${i}` })) as any,
      };
      const page2: SpVendorSoftwareResponseDataDto = {
        totalCount: 250,
        pageNum: 2,
        pageSize: 200,
        list: Array.from({ length: 50 }, (_, i) => ({ category4S, siteId: SITE_ID, id: `p2-${i}` })) as any,
      };
      getSoftwareDataSpy
        .mockResolvedValueOnce({ data: page1 })
        .mockResolvedValueOnce({ data: page2 });
      const processFn = jest.fn();
      await service.handlePullSoftwareData(SITE_ID, category4S as any, processFn);
      expect(getSoftwareDataSpy).toHaveBeenCalledTimes(2);
      expect(getSoftwareDataSpy).toHaveBeenNthCalledWith(
        1,
        expect.objectContaining({ pageNum: 1, pageSize: 200 }),
      );
      expect(getSoftwareDataSpy).toHaveBeenNthCalledWith(
        2,
        expect.objectContaining({ pageNum: 2, pageSize: 200 }),
      );
      expect(processFn).toHaveBeenCalledTimes(2);
      expect(processFn).toHaveBeenNthCalledWith(1, page1, SITE_ID);
      expect(processFn).toHaveBeenNthCalledWith(2, page2, SITE_ID);
      expect(sitesService.updateLastSyncedAtForType).toHaveBeenCalledWith(
        SITE_ID,
        'e-permit.software',
        expect.any(Date),
      );
    });
  });
});
