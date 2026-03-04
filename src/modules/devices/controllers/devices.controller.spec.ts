import { BadRequestException } from '@nestjs/common';
import { DevicesController } from './devices.controller';
import { PushDeviceDto } from '../dto/push-device.dto';
import { AuthUser as AuthUserType } from 'src/auth/guards/permission.guard';

describe('DevicesController - pushDevices (VIA-5 / TC-213, TC-261)', () => {
  let controller: DevicesController;
  const devicesService = {
    createDevices: jest.fn().mockResolvedValue(undefined),
    updateDevice: jest.fn(),
    deleteDevice: jest.fn(),
  } as any;

  beforeEach(() => {
    jest.clearAllMocks();
    controller = new DevicesController(devicesService);
  });

  it('allows creating devices when siteId is omitted and fills from user.siteId', async () => {
    const user: AuthUserType = {
      sub: 'user-1',
      username: 'user@example.com',
      email: 'user@example.com',
      siteId: 'XPC',
      cicSiteId: 29,
    };

    const payload: PushDeviceDto[] = [
      new PushDeviceDto({
        category4S: 'ai-monitoring',
        // siteId and cicSiteId omitted intentionally
        deviceProperties: {
          deviceSn: 'SN-1',
          deviceName: 'Device 1',
        } as any,
      }),
    ];

    await controller.pushDevices(payload, user);

    expect(devicesService.createDevices).toHaveBeenCalledTimes(1);
    const [devicesArg] = (devicesService.createDevices as jest.Mock).mock.calls[0];
    expect(devicesArg[0].siteId).toBe('XPC');
    expect(devicesArg[0].cicSiteId).toBe(29);
  });

  it('rejects devices when body.siteId does not match authorized user.siteId (TC-213/TC-261)', async () => {
    const user: AuthUserType = {
      sub: 'user-1',
      username: 'user@example.com',
      email: 'user@example.com',
      siteId: 'XPC', // authorized site
      cicSiteId: 29,
    };

    const payload: PushDeviceDto[] = [
      new PushDeviceDto({
        category4S: 'confined-space',
        siteId: '27', // mismatched site (QC TC-213 scenario)
        cicSiteId: 999,
        deviceProperties: {
          deviceSn: 'SN-8655078237',
          deviceName: 'Confined Space Device',
          locationType: 1,
        } as any,
      }),
    ];

    await expect(controller.pushDevices(payload, user)).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(devicesService.createDevices).not.toHaveBeenCalled();
  });
});

