import { Cron, CronExpression, CronOptions } from '@nestjs/schedule';

/**
 * Conditionally applies NestJS @Cron based on CRON_ENABLED env.
 *
 * When CRON_ENABLED is set to "false", the underlying @Cron decorator
 * is NOT applied and the method will not be scheduled at all.
 *
 * Usage:
 *   @CronIfEnabled(CronExpression.EVERY_30_SECONDS)
 *   handleCron() { ... }
 */
export function CronIfEnabled(
  cronTime: string | CronExpression,
  options?: CronOptions,
): MethodDecorator {
  const isEnabled = process.env.CRON_ENABLED?.toLowerCase() !== 'false';

  if (!isEnabled) {
    // No-op decorator: method is not registered as a cron job
    return () => {
      // intentionally empty
    };
  }

  // Delegate to Nest's @Cron when enabled
  return Cron(cronTime, options) as MethodDecorator;
}

