import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { CATEGORY_4S } from '../../../common/constants/category4s.constant';
import { PushDeviceDto } from '../dto/push-device.dto';
import { DevicesService } from './devices.service';
import { AiMonitoringDevicesService } from '../../ai-monitoring/services/ai-monitoring-devices.service';
import { ConfinedSpaceDevicesService } from '../../confined-space-monitoring/services/confined-space-devices.service';
import { LockKeyDevicesService } from '../../lock-key-system/services/lock-key-devices.service';
import { ScaffoldCouplerDevicesService } from '../../scaffold-coupler-monitoring/services/scaffold-coupler-devices.service';
import { SmartMonitoringDevicesService } from '../../smart-monitoring/services/smart-monitoring-devices.service';
import { TowerCraneDevicesService } from '../../tower-crane/services/tower-crane-devices.service';
import { MobilePlantDevicesService } from '../../mobile-plant/services/mobile-plant-devices.service';
import { MewpDevicesService } from '../../mewp-sgd/services/mewp-devices.service';
import { UnifiedDevicesService } from './unified-devices.service';
import { LocationType } from '../../confined-space-monitoring/enums/location-type.enum';
import { LockType } from '../../lock-key-system/enums/lock-type.enum';
import { LockState } from '../../lock-key-system/enums/lock-state.enum';

const SITE_ID = 'site-1';
const CIC_SITE_ID = 1001;

function buildMockPushDevice(overrides: Partial<PushDeviceDto> = {}): PushDeviceDto {
  return {
    category4S: CATEGORY_4S.AI_MONITORING,
    siteId: SITE_ID,
    cicSiteId: CIC_SITE_ID,
    pushAt: '2025-01-06T14:40:16+08:00',
    deviceProperties: {
      deviceSn: 'SN-001',
      deviceName: 'Device 001',
    },
    ...overrides,
  } as PushDeviceDto;
}

describe('DevicesService', () => {
  let service: DevicesService;
  let aiMonitoringDevicesService: { upsertDevices: jest.Mock; findManyByDeviceSn: jest.Mock };
  let confinedSpaceDevicesService: { upsertDevices: jest.Mock; findManyByDeviceSn: jest.Mock };
  let lockKeyDevicesService: { upsertDevices: jest.Mock; findManyByDeviceSn: jest.Mock };
  let scaffoldCouplerDevicesService: { upsertDevices: jest.Mock; findManyByDeviceSn: jest.Mock };
  let smartMonitoringDevicesService: { upsertBatch: jest.Mock; findManyByDeviceSn: jest.Mock };
  let towerCraneDevicesService: {
    upsertDevices: jest.Mock;
    findManyByDeviceSn: jest.Mock;
    findManyByMachineId: jest.Mock;
  };
  let mobilePlantDevicesService: {
    upsertDevices: jest.Mock;
    findManyByDeviceSn: jest.Mock;
    findManyByMachineId: jest.Mock;
  };
  let mewpDevicesService: { upsertDevices: jest.Mock; findManyByDeviceSn: jest.Mock };
  let unifiedDevicesService: { upsertDevices: jest.Mock; findManyByDeviceSn: jest.Mock };

  beforeEach(async () => {
    aiMonitoringDevicesService = {
      upsertDevices: jest.fn().mockResolvedValue(undefined),
      findManyByDeviceSn: jest.fn().mockResolvedValue([]),
    };
    confinedSpaceDevicesService = {
      upsertDevices: jest.fn().mockResolvedValue(undefined),
      findManyByDeviceSn: jest.fn().mockResolvedValue([]),
    };
    lockKeyDevicesService = {
      upsertDevices: jest.fn().mockResolvedValue(undefined),
      findManyByDeviceSn: jest.fn().mockResolvedValue([]),
    };
    scaffoldCouplerDevicesService = {
      upsertDevices: jest.fn().mockResolvedValue(undefined),
      findManyByDeviceSn: jest.fn().mockResolvedValue([]),
    };
    smartMonitoringDevicesService = {
      upsertBatch: jest.fn().mockResolvedValue(undefined),
      findManyByDeviceSn: jest.fn().mockResolvedValue([]),
    };
    towerCraneDevicesService = {
      upsertDevices: jest.fn().mockResolvedValue(undefined),
      findManyByDeviceSn: jest.fn().mockResolvedValue([]),
      findManyByMachineId: jest.fn().mockResolvedValue([]),
    };
    mobilePlantDevicesService = {
      upsertDevices: jest.fn().mockResolvedValue(undefined),
      findManyByDeviceSn: jest.fn().mockResolvedValue([]),
      findManyByMachineId: jest.fn().mockResolvedValue([]),
    };
    mewpDevicesService = {
      upsertDevices: jest.fn().mockResolvedValue(undefined),
      findManyByDeviceSn: jest.fn().mockResolvedValue([]),
    };
    unifiedDevicesService = {
      upsertDevices: jest.fn().mockResolvedValue(undefined),
      findManyByDeviceSn: jest.fn().mockResolvedValue([]),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DevicesService,
        { provide: AiMonitoringDevicesService, useValue: aiMonitoringDevicesService },
        { provide: ConfinedSpaceDevicesService, useValue: confinedSpaceDevicesService },
        { provide: LockKeyDevicesService, useValue: lockKeyDevicesService },
        { provide: ScaffoldCouplerDevicesService, useValue: scaffoldCouplerDevicesService },
        { provide: SmartMonitoringDevicesService, useValue: smartMonitoringDevicesService },
        { provide: TowerCraneDevicesService, useValue: towerCraneDevicesService },
        { provide: MobilePlantDevicesService, useValue: mobilePlantDevicesService },
        { provide: MewpDevicesService, useValue: mewpDevicesService },
        { provide: UnifiedDevicesService, useValue: unifiedDevicesService },
      ],
    }).compile();

    service = module.get(DevicesService);
  });

  describe('pushDevices', () => {
    it('should throw BadRequestException when devices is an empty array', async () => {
      await expect(service.pushDevices([])).rejects.toThrow(BadRequestException);
      await expect(service.pushDevices([])).rejects.toThrow(/non-empty array/);
    });

    it('should throw BadRequestException when devices is not an array', async () => {
      await expect(service.pushDevices(null as unknown as PushDeviceDto[])).rejects.toThrow(BadRequestException);
      await expect(service.pushDevices(null as unknown as PushDeviceDto[])).rejects.toThrow(/non-empty array/);
    });

    it('should throw BadRequestException when devices is undefined', async () => {
      await expect(service.pushDevices(undefined as unknown as PushDeviceDto[])).rejects.toThrow(BadRequestException);
    });
  });

  describe('createDevices', () => {
    it('should throw BadRequestException when deviceSn already exists in database', async () => {
      const deviceSn = 'SN-create-dup-db';
      const raw = buildMockPushDevice({
        category4S: CATEGORY_4S.AI_MONITORING,
        deviceProperties: { deviceSn, deviceName: 'Device' },
      });
      let findManyCallCount = 0;
      aiMonitoringDevicesService.findManyByDeviceSn = jest.fn().mockImplementation(() => {
        findManyCallCount += 1;
        return Promise.resolve(findManyCallCount > 1 ? [{ deviceSn }] : []);
      });
      await service.createDevices([raw]);
      await expect(service.createDevices([raw])).rejects.toThrow(BadRequestException);
      await expect(service.createDevices([raw])).rejects.toThrow(/already exist/);
    });
  });

  describe('processAiMonitoringDevices', () => {
    it('should transform SP raw device to CMP AI Monitoring format and call upsertDevices', async () => {
      const raw: PushDeviceDto = buildMockPushDevice({
        category4S: CATEGORY_4S.AI_MONITORING,
        deviceProperties: { deviceSn: 'AI-SN-1', deviceName: 'AI Cam 01' },
        machineProperties: { machineId: 'M1', machineType: '182' },
        pushAt: '2025-01-06T10:00:00Z',
        additionalProperties: { remark: 'test' },
      });
      await service.pushDevices([raw]);
      expect(aiMonitoringDevicesService.upsertDevices).toHaveBeenCalledTimes(1);
      const dtos = aiMonitoringDevicesService.upsertDevices.mock.calls[0][0];
      expect(dtos).toHaveLength(1);
      expect(dtos[0]).toMatchObject({
        siteId: SITE_ID,
        cicSiteId: CIC_SITE_ID,
        deviceSn: 'AI-SN-1',
        deviceName: 'AI Cam 01',
        machineId: 'M1',
        machineType: '182',
        pushTime: '2025-01-06T10:00:00Z',
        metadata: { remark: 'test' },
      });
    });

    it('should default machineId to empty string when missing', async () => {
      const raw = buildMockPushDevice({
        category4S: CATEGORY_4S.AI_MONITORING,
        machineProperties: undefined,
      });
      await service.pushDevices([raw]);
      const dtos = aiMonitoringDevicesService.upsertDevices.mock.calls[0][0];
      expect(dtos[0].machineId).toBe('');
    });

    it('should throw when deviceProperties or pushAt missing', async () => {
      await expect(
        service.pushDevices([buildMockPushDevice({ category4S: CATEGORY_4S.AI_MONITORING, deviceProperties: undefined })]),
      ).rejects.toThrow(BadRequestException);
      await expect(
        service.pushDevices([buildMockPushDevice({ category4S: CATEGORY_4S.AI_MONITORING, pushAt: undefined })]),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('processTowerCraneDevices', () => {
    it('should transform SP raw device to CMP Tower Crane format', async () => {
      const raw = buildMockPushDevice({
        category4S: CATEGORY_4S.TOWER_CRANE,
        deviceProperties: { deviceSn: 'TC-SN-1', deviceName: 'Tower Crane 01' },
        machineProperties: { machineId: 'MC-1', machineType: '1' },
        pushAt: '2025-01-06T12:00:00Z',
        additionalProperties: { zoneId: 'Z1' },
      });
      await service.pushDevices([raw]);
      expect(towerCraneDevicesService.upsertDevices).toHaveBeenCalledTimes(1);
      const dtos = towerCraneDevicesService.upsertDevices.mock.calls[0][0];
      expect(dtos[0]).toMatchObject({
        siteId: SITE_ID,
        cicSiteId: CIC_SITE_ID,
        deviceSn: 'TC-SN-1',
        deviceName: 'Tower Crane 01',
        machineId: 'MC-1',
        machineType: '1',
        pushTime: '2025-01-06T12:00:00Z',
        metadata: { zoneId: 'Z1' },
      });
    });

    it('should throw when deviceProperties or pushAt missing', async () => {
      await expect(
        service.pushDevices([buildMockPushDevice({ category4S: CATEGORY_4S.TOWER_CRANE, deviceProperties: undefined })]),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('processMobilePlantDevices', () => {
    it('should transform SP raw device to CMP Mobile Plant format', async () => {
      const raw = buildMockPushDevice({
        category4S: CATEGORY_4S.MOBILE_PLANT_OPERATION,
        deviceProperties: { deviceSn: 'MP-SN-1', deviceName: 'Mobile Plant 01' },
        machineProperties: { machineId: 'MP-M1', machineType: '2' },
        pushAt: '2025-01-06T13:00:00Z',
      });
      await service.pushDevices([raw]);
      expect(mobilePlantDevicesService.upsertDevices).toHaveBeenCalledTimes(1);
      const dtos = mobilePlantDevicesService.upsertDevices.mock.calls[0][0];
      expect(dtos[0]).toMatchObject({
        siteId: SITE_ID,
        cicSiteId: CIC_SITE_ID,
        deviceSn: 'MP-SN-1',
        deviceName: 'Mobile Plant 01',
        machineId: 'MP-M1',
        machineType: '2',
        pushTime: '2025-01-06T13:00:00Z',
      });
    });

    it('should throw when deviceProperties or pushAt missing', async () => {
      await expect(
        service.pushDevices([buildMockPushDevice({ category4S: CATEGORY_4S.MOBILE_PLANT_OPERATION, deviceProperties: undefined })]),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('processConfinedSpaceDevices', () => {
    it('should transform SP raw device to CMP Confined Space format with metadata', async () => {
      const raw = buildMockPushDevice({
        category4S: CATEGORY_4S.CONFINED_SPACE,
        deviceProperties: {
          deviceSn: 'CS-SN-1',
          deviceName: 'Confined Space 01',
          spaceName: 'Space A',
          locationType: LocationType.FLOOR_PLAN,
        },
        pushAt: '2025-01-06T14:00:00Z',
        additionalProperties: {
          locationUrl: 'https://loc.example',
          locationDesc: 'Second floor',
          planX: '10',
          planY: '20',
          longitude: '114.1',
          latitude: '22.2',
        },
      });
      await service.pushDevices([raw]);
      expect(confinedSpaceDevicesService.upsertDevices).toHaveBeenCalledTimes(1);
      const dtos = confinedSpaceDevicesService.upsertDevices.mock.calls[0][0];
      expect(dtos[0]).toMatchObject({
        siteId: SITE_ID,
        cicSiteId: CIC_SITE_ID,
        deviceSn: 'CS-SN-1',
        deviceName: 'Confined Space 01',
        spaceName: 'Space A',
        locationType: LocationType.FLOOR_PLAN,
        pushTime: '2025-01-06T14:00:00Z',
        metadata: {
          locationUrl: 'https://loc.example',
          locationDesc: 'Second floor',
          planX: '10',
          planY: '20',
          longitude: '114.1',
          latitude: '22.2',
        },
      });
    });

    it('should throw when deviceProperties.locationType', async () => {
      await expect(
        service.pushDevices([
          buildMockPushDevice({
            category4S: CATEGORY_4S.CONFINED_SPACE,
            deviceProperties: { deviceSn: 'x', deviceName: 'y', locationType: undefined as any },
          }),
        ]),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw when pushAt missing', async () => {
      await expect(
        service.pushDevices([
          buildMockPushDevice({
            category4S: CATEGORY_4S.CONFINED_SPACE,
            deviceProperties: { deviceSn: 'x', deviceName: 'y', locationType: 1 },
            pushAt: undefined
          }),
        ]),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('processLockKeyDevices', () => {
    it('should transform SP raw device to CMP Lock Key format', async () => {
      const raw = buildMockPushDevice({
        category4S: CATEGORY_4S.LOCK_KEY,
        deviceProperties: {
          deviceSn: 'LK-SN-1',
          deviceName: 'Lock 01',
          lockType: LockType.BLUETOOTH_LOCK,
          blnState: LockState.IDLE,
          locationType: LocationType.GPS,
        },
        additionalProperties: { remark: 'lock remark' },
      });
      await service.pushDevices([raw]);
      expect(lockKeyDevicesService.upsertDevices).toHaveBeenCalledTimes(1);
      const dtos = lockKeyDevicesService.upsertDevices.mock.calls[0][0];
      expect(dtos[0]).toMatchObject({
        siteId: SITE_ID,
        cicSiteId: CIC_SITE_ID,
        deviceSn: 'LK-SN-1',
        deviceName: 'Lock 01',
        lockType: LockType.BLUETOOTH_LOCK,
        blnState: LockState.IDLE,
        locationType: LocationType.GPS,
        metadata: { remark: 'lock remark' },
      });
    });

    it('should default metadata to empty object when missing', async () => {
      const raw = buildMockPushDevice({
        category4S: CATEGORY_4S.LOCK_KEY,
        deviceProperties: {
          deviceSn: 'LK-SN-2',
          deviceName: 'Lock 02',
          lockType: LockType.WIFI_LOCK,
          blnState: LockState.BINDING,
          locationType: LocationType.FLOOR_PLAN,
        },
        additionalProperties: undefined,
      });
      await service.pushDevices([raw]);
      const dtos = lockKeyDevicesService.upsertDevices.mock.calls[0][0];
      expect(dtos[0].metadata).toEqual({});
    });

    it('should throw when lockType, blnState or locationType missing', async () => {
      await expect(
        service.pushDevices([
          buildMockPushDevice({
            category4S: CATEGORY_4S.LOCK_KEY,
            deviceProperties: {
              deviceSn: 'x',
              deviceName: 'y',
              lockType: undefined as any,
              blnState: LockState.IDLE,
              locationType: LocationType.GPS,
            },
          }),
        ]),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('processScaffoldCouplerDevices', () => {
    it('should transform SP raw device to CMP Scaffold Coupler format', async () => {
      const raw = buildMockPushDevice({
        category4S: CATEGORY_4S.SCAFFOLD_COUPLER,
        deviceProperties: {
          deviceSn: 'SC-SN-1',
          deviceName: 'Scaffold 01',
          expirationTime: '2025-12-31T23:59:59Z',
          deviceType: 1,
          direction: 'south',
        },
        additionalProperties: { locationDesc: 'Zone B' },
      });
      await service.pushDevices([raw]);
      expect(scaffoldCouplerDevicesService.upsertDevices).toHaveBeenCalledTimes(1);
      const dtos = scaffoldCouplerDevicesService.upsertDevices.mock.calls[0][0];
      expect(dtos[0]).toMatchObject({
        siteId: SITE_ID,
        cicSiteId: CIC_SITE_ID,
        deviceSn: 'SC-SN-1',
        deviceName: 'Scaffold 01',
        expirationTime: '2025-12-31T23:59:59Z',
        deviceType: 1,
        direction: 'south',
        locationDesc: 'Zone B',
      });
    });

    it('should use additionalProperties.locationDesc when provided', async () => {
      const raw = buildMockPushDevice({
        category4S: CATEGORY_4S.SCAFFOLD_COUPLER,
        deviceProperties: {
          deviceSn: 'SC-SN-2',
          deviceName: 'Scaffold 02',
          expirationTime: '2025-12-31T00:00:00Z',
          deviceType: 2,
          direction: 'north',
        },
        additionalProperties: { locationDesc: 'Zone C description' },
      });
      await service.pushDevices([raw]);
      const dtos = scaffoldCouplerDevicesService.upsertDevices.mock.calls[0][0];
      expect(dtos[0].locationDesc).toBe('Zone C description');
    });

    it('should throw when required deviceProperties fields missing', async () => {
      await expect(
        service.pushDevices([
          buildMockPushDevice({
            category4S: CATEGORY_4S.SCAFFOLD_COUPLER,
            deviceProperties: {
              deviceSn: 'x',
              deviceName: 'y',
              expirationTime: '2025-12-31Z',
              deviceType: undefined as any,
              direction: 'east',
            },
          }),
        ]),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('processSmartMonitoringDevices', () => {
    it('should transform SP raw device to CMP Smart Monitoring format with worker context', async () => {
      const raw = buildMockPushDevice({
        category4S: CATEGORY_4S.SMART_MONITORING_DEVICE,
        deviceProperties: { deviceSn: 'SM-SN-1', deviceName: 'Smart Mon 01' },
        pushAt: '2025-01-06T15:00:00Z',
        worker: { workerId: 'W1', workerName: 'John', phone: '+85212345678' },
        additionalProperties: { imageUrl: 'https://img.example' },
      });
      await service.pushDevices([raw]);
      expect(smartMonitoringDevicesService.upsertBatch).toHaveBeenCalledTimes(1);
      const dtos = smartMonitoringDevicesService.upsertBatch.mock.calls[0][0];
      expect(dtos[0]).toMatchObject({
        siteId: SITE_ID,
        cicSiteId: CIC_SITE_ID,
        deviceSn: 'SM-SN-1',
        deviceName: 'Smart Mon 01',
        pushTime: '2025-01-06T15:00:00Z',
        context: {
          workerId: 'W1',
          workerName: 'John',
          phone: '+85212345678',
        },
        metadata: { imageUrl: 'https://img.example' },
      });
    });

    it('should throw when deviceProperties missing', async () => {
      await expect(
        service.pushDevices([
          buildMockPushDevice({
            category4S: CATEGORY_4S.SMART_MONITORING_DEVICE,
            deviceProperties: undefined,
            worker: { workerId: 'W1', workerName: 'John', phone: '+85212345678' },
          }),
        ]),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw when pushAt missing', async () => {
      await expect(
        service.pushDevices([
          buildMockPushDevice({
            category4S: CATEGORY_4S.SMART_MONITORING_DEVICE,
            pushAt: undefined,
            worker: { workerId: 'W1', workerName: 'John', phone: '+85212345678' },
          }),
        ]),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw when worker missing', async () => {
      await expect(
        service.pushDevices([buildMockPushDevice({ category4S: CATEGORY_4S.SMART_MONITORING_DEVICE, worker: undefined })]),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('processMewpDevices', () => {
    it('should transform SP raw device to CMP MEWP format', async () => {
      const raw = buildMockPushDevice({
        category4S: CATEGORY_4S.MEWP,
        deviceProperties: { deviceSn: 'MEWP-SN-1', deviceName: 'MEWP 01' },
        pushAt: '2025-01-06T16:00:00Z',
        additionalProperties: { remark: 'mewp device' },
      });
      await service.pushDevices([raw]);
      expect(mewpDevicesService.upsertDevices).toHaveBeenCalledTimes(1);
      const dtos = mewpDevicesService.upsertDevices.mock.calls[0][0];
      expect(dtos[0]).toMatchObject({
        siteId: SITE_ID,
        cicSiteId: CIC_SITE_ID,
        deviceSn: 'MEWP-SN-1',
        deviceName: 'MEWP 01',
        pushTime: '2025-01-06T16:00:00Z',
        metadata: { remark: 'mewp device' },
      });
    });

    it('should throw when deviceProperties or pushAt missing', async () => {
      await expect(
        service.pushDevices([buildMockPushDevice({ category4S: CATEGORY_4S.MEWP, pushAt: undefined })]),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('processOthersDevices', () => {
    it('should transform SP raw device to CMP Unified (others) format', async () => {
      const raw = buildMockPushDevice({
        category4S: CATEGORY_4S.OTHERS,
        deviceProperties: { deviceSn: 'OTH-SN-1', deviceName: 'Other Device 01' },
        pushAt: '2025-01-06T17:00:00Z',
        additionalProperties: { remark: 'others' },
      });
      await service.pushDevices([raw]);
      expect(unifiedDevicesService.upsertDevices).toHaveBeenCalledTimes(1);
      const dtos = unifiedDevicesService.upsertDevices.mock.calls[0][0];
      expect(dtos[0]).toMatchObject({
        siteId: SITE_ID,
        cicSiteId: CIC_SITE_ID,
        deviceSn: 'OTH-SN-1',
        deviceName: 'Other Device 01',
        pushTime: '2025-01-06T17:00:00Z',
        metadata: { remark: 'others' },
      });
    });

    it('should throw when deviceProperties or pushAt missing', async () => {
      await expect(
        service.pushDevices([buildMockPushDevice({ category4S: CATEGORY_4S.OTHERS, deviceProperties: undefined })]),
      ).rejects.toThrow(BadRequestException);
    });
  });
});
