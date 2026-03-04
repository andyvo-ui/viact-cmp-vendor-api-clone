import { MessagePattern, Transport } from '@nestjs/microservices';

/**
 * Conditionally applies NestJS @MessagePattern based on EVENTS_ENABLED env.
 *
 * When EVENTS_ENABLED is set to "false", the underlying @MessagePattern decorator
 * is NOT applied and the method will not subscribe to any messages.
 *
 * Usage:
 *   @MessagePatternIfEnabled(QUEUE_MESSAGE_PATTERNS.AI_MONITORING_PULL_DEVICE)
 *   handleAiMonitoringPull(...) { ... }
 */
export function MessagePatternIfEnabled(
  pattern: string,
  transport?: Transport,
): MethodDecorator {
  const isEnabled = process.env.EVENTS_ENABLED?.toLowerCase() === 'true';

  if (!isEnabled) {
    // No-op decorator: worker is not registered as a message listener
    return () => {
      // intentionally empty
    };
  }

  return MessagePattern(pattern as any, transport) as MethodDecorator;
}

