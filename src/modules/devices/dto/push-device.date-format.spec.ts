import { validate } from 'class-validator';
import { PushDeviceDto } from './push-device.dto';
import { CATEGORY_4S } from '../../../common/constants/category4s.constant';

describe('PushDeviceDto pushAt ISO 8601 validation', () => {
  it('accepts valid ISO 8601 pushAt', async () => {
    const dto = new PushDeviceDto({
      category4S: CATEGORY_4S.SCAFFOLD_COUPLER,
      siteId: 'SITE-1',
      pushAt: '2026-03-04T12:34:56+08:00',
    });

    const errors = await validate(dto);

    expect(errors).toHaveLength(0);
  });

  it('rejects non-ISO pushAt like 03-04-2026', async () => {
    const dto = new PushDeviceDto({
      category4S: CATEGORY_4S.SCAFFOLD_COUPLER,
      siteId: 'SITE-1',
      pushAt: '03-04-2026',
    });

    const errors = await validate(dto);

    expect(errors.length).toBeGreaterThan(0);
    const messages = errors.flatMap((e) => Object.values(e.constraints ?? {}));
    expect(messages.some((m) => m.includes('pushAt must be a valid ISO 8601 datetime string'))).toBe(
      true,
    );
  });
});

