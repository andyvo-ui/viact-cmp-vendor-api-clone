import { validate } from 'class-validator';
import { PushDeviceDto } from './push-device.dto';
import { CATEGORY_4S } from 'src/common/constants/category4s.constant';

describe('PushDeviceDto required fields (VIA-6 / TC-229, TC-238)', () => {
  it('fails validation when both siteId and cicSiteId are missing', async () => {
    const dto = new PushDeviceDto({
      category4S: CATEGORY_4S.SCAFFOLD_COUPLER,
      // siteId: undefined,
      // cicSiteId: undefined,
      deviceProperties: {
        deviceSn: 'SN-123',
        deviceName: 'Scaffold Device',
        expirationTime: '2026-04-03T00:00:00+08:00',
        deviceType: 1,
        direction: 'N',
      } as any,
    });

    const errors = await validate(dto);
    // Expect at least one error for siteId / cicSiteId
    expect(errors.length).toBeGreaterThan(0);
    const propertyNames = errors.map((e) => e.property);
    expect(propertyNames).toContain('siteId');
  });

  it('fails validation when deviceSn is missing in deviceProperties (scaffold-coupler)', async () => {
    const dto = new PushDeviceDto({
      category4S: CATEGORY_4S.SCAFFOLD_COUPLER,
      siteId: 'XPC',
      deviceProperties: {
        // deviceSn missing
        deviceName: 'Scaffold Device',
        expirationTime: '2026-04-03T00:00:00+08:00',
        deviceType: 1,
        direction: 'N',
      } as any,
    });

    const errors = await validate(dto);
    const devicePropsError = errors.find((e) => e.property === 'deviceProperties');
    expect(devicePropsError).toBeDefined();
  });

  it('fails validation when deviceSn is missing in deviceProperties (smart-monitoring-device)', async () => {
    const dto = new PushDeviceDto({
      category4S: CATEGORY_4S.SMART_MONITORING_DEVICE,
      siteId: 'XPC',
      deviceProperties: {
        // deviceSn missing
        deviceName: 'Smart Watch',
      } as any,
    });

    const errors = await validate(dto);
    const devicePropsError = errors.find((e) => e.property === 'deviceProperties');
    expect(devicePropsError).toBeDefined();
  });
});

