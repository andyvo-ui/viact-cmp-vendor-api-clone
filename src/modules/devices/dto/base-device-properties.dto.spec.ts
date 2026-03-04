import { validate } from 'class-validator';
import { AdditionalPropertiesDto } from './base-device-properties.dto';

describe('AdditionalPropertiesDto URL validation (streamUrl & locationUrl)', () => {
  it('accepts valid HTTP streamUrl and locationUrl', async () => {
    const dto = new AdditionalPropertiesDto();
    dto.streamUrl = 'https://example.com/stream.flv';
    dto.locationUrl = 'http://example.com/floorplan.jpeg';

    const errors = await validate(dto);

    expect(errors).toHaveLength(0);
  });

  it('rejects invalid streamUrl format', async () => {
    const dto = new AdditionalPropertiesDto();
    dto.streamUrl = 'not_a_url';

    const errors = await validate(dto);

    expect(errors.length).toBeGreaterThan(0);
    const messages = errors.flatMap((e) => Object.values(e.constraints ?? {}));
    expect(messages.some((m) => m.includes('streamUrl must be a valid URL'))).toBe(true);
  });

  it('rejects invalid locationUrl format', async () => {
    const dto = new AdditionalPropertiesDto();
    dto.locationUrl = 'not_a_url';

    const errors = await validate(dto);

    expect(errors.length).toBeGreaterThan(0);
    const messages = errors.flatMap((e) => Object.values(e.constraints ?? {}));
    expect(messages.some((m) => m.includes('locationUrl must be a valid URL'))).toBe(true);
  });
});

