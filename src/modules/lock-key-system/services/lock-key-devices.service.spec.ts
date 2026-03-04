import { BadRequestException } from '@nestjs/common';
import { LockKeyDevicesService } from './lock-key-devices.service';
import { LocationType } from '../enums/location-type.enum';
import { UpsertDeviceDto } from '../dto/upsert.device.param.dto';

describe('LockKeyDevicesService', () => {
  let service: LockKeyDevicesService;
  let bulkCreateMock: jest.Mock;
  let batchResolveSiteIdsMock: jest.Mock;

  beforeEach(() => {
    bulkCreateMock = jest.fn().mockResolvedValue(undefined);
    batchResolveSiteIdsMock = jest.fn().mockResolvedValue([
      { id: 'site-1', siteId: 'SITE-1', cicSiteId: 1001 },
    ]);

    const deviceModelMock = {
      bulkCreate: bulkCreateMock,
    };

    const deviceLatestMeasurementModelMock = {};

    const sitesServiceMock = {
      batchResolveSiteIds: batchResolveSiteIdsMock,
    };

    service = new LockKeyDevicesService(
      deviceModelMock as any,
      deviceLatestMeasurementModelMock as any,
      sitesServiceMock as any,
    );
  });

  describe('upsertDevices', () => {
    it('accepts devices without metadata (location optional)', async () => {
      const dtos: UpsertDeviceDto[] = [
        {
          siteId: 'SITE-1',
          cicSiteId: 1001,
          deviceSn: 'LK-001',
          deviceName: 'Lock 1',
          lockType: 1 as any,
          blnState: 1 as any,
          locationType: LocationType.GPS,
        },
      ];

      await service.upsertDevices(dtos);

      expect(batchResolveSiteIdsMock).toHaveBeenCalledWith([
        { siteId: 'SITE-1', cicSiteId: 1001 },
      ]);
      expect(bulkCreateMock).toHaveBeenCalledTimes(1);
      expect(bulkCreateMock.mock.calls[0][0]).toHaveLength(1);
    });

    it('throws when metadata is provided for GPS without longitude', async () => {
      const dtos: UpsertDeviceDto[] = [
        {
          siteId: 'SITE-1',
          cicSiteId: 1001,
          deviceSn: 'LK-002',
          deviceName: 'Lock 2',
          lockType: 1 as any,
          blnState: 1 as any,
          locationType: LocationType.GPS,
          metadata: {
            latitude: '22.31918',
          } as any,
        },
      ];

      await expect(service.upsertDevices(dtos)).rejects.toBeInstanceOf(BadRequestException);
      expect(bulkCreateMock).not.toHaveBeenCalled();
    });

    it('throws when metadata is provided for FLOOR_PLAN without planX or planY', async () => {
      const dtosMissingPlanX: UpsertDeviceDto[] = [
        {
          siteId: 'SITE-1',
          cicSiteId: 1001,
          deviceSn: 'LK-003',
          deviceName: 'Lock 3',
          lockType: 1 as any,
          blnState: 1 as any,
          locationType: LocationType.FLOOR_PLAN,
          metadata: {
            planY: '30',
          } as any,
        },
      ];

      await expect(service.upsertDevices(dtosMissingPlanX)).rejects.toBeInstanceOf(
        BadRequestException,
      );
      expect(bulkCreateMock).not.toHaveBeenCalled();

      const dtosMissingPlanY: UpsertDeviceDto[] = [
        {
          siteId: 'SITE-1',
          cicSiteId: 1001,
          deviceSn: 'LK-004',
          deviceName: 'Lock 4',
          lockType: 1 as any,
          blnState: 1 as any,
          locationType: LocationType.FLOOR_PLAN,
          metadata: {
            planX: '15',
          } as any,
        },
      ];

      await expect(service.upsertDevices(dtosMissingPlanY)).rejects.toBeInstanceOf(
        BadRequestException,
      );
      expect(bulkCreateMock).not.toHaveBeenCalled();
    });

    it('accepts bulk import of multiple valid devices', async () => {
      const dtos: UpsertDeviceDto[] = [
        {
          siteId: 'SITE-1',
          cicSiteId: 1001,
          deviceSn: 'LK-010',
          deviceName: 'Lock GPS',
          lockType: 1 as any,
          blnState: 1 as any,
          locationType: LocationType.GPS,
          metadata: {
            longitude: '114.17722',
            latitude: '22.31918',
          } as any,
        },
        {
          siteId: 'SITE-1',
          cicSiteId: 1001,
          deviceSn: 'LK-011',
          deviceName: 'Lock Floor',
          lockType: 1 as any,
          blnState: 1 as any,
          locationType: LocationType.FLOOR_PLAN,
          metadata: {
            planX: '15',
            planY: '30',
          } as any,
        },
      ];

      batchResolveSiteIdsMock.mockResolvedValue([
        { id: 'site-1', siteId: 'SITE-1', cicSiteId: 1001 },
        { id: 'site-1', siteId: 'SITE-1', cicSiteId: 1001 },
      ]);

      await service.upsertDevices(dtos);

      expect(batchResolveSiteIdsMock).toHaveBeenCalledWith([
        { siteId: 'SITE-1', cicSiteId: 1001 },
        { siteId: 'SITE-1', cicSiteId: 1001 },
      ]);
      expect(bulkCreateMock).toHaveBeenCalledTimes(1);
      expect(bulkCreateMock.mock.calls[0][0]).toHaveLength(2);
    });
  });
});
