import { ConfigService } from '@nestjs/config';

export interface AppConfigOptions {
  defaultTimezone: string;
}

export function getAppConfig(configService: ConfigService): AppConfigOptions {
  return {
    defaultTimezone:
      configService.get<string>('DEFAULT_TIMEZONE') ?? 'Asia/Hong_Kong',
  };
}

