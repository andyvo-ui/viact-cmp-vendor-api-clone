import * as Sentry from '@sentry/node';
import { ConfigService } from '@nestjs/config';

export function initializeSentry(configService: ConfigService) {
  const sentryEnabled = configService.get<boolean>('SENTRY_ENABLED', false);
  const sentryDsn = configService.get<string>('SENTRY_DSN');

  // If Sentry is not enabled or DSN missing, do nothing
  if (!sentryEnabled || !sentryDsn) {
    return;
  }

  // Initialize Sentry without profiling to avoid native module issues
  Sentry.init({
    dsn: sentryDsn,
    environment: configService.get<string>('SENTRY_ENVIRONMENT', 'development'),
    tracesSampleRate: 1.0,
  });
}



