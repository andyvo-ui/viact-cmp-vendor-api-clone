import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { RmqContext } from '@nestjs/microservices';
import { canRetry, getRetryCount, publishToParkingLotQueue } from './rabbitmq-retry.util';
import {
  getRabbitMqRetryConfig,
  getRabbitMqTopologyNames,
} from 'src/config/rabbitmq.config';

export async function executeWithRetry<T>(
  context: RmqContext,
  configService: ConfigService,
  logger: Logger,
  handler: () => Promise<T>,
): Promise<void> {
  const channel = context.getChannelRef();
  const originalMsg = context.getMessage();
  const pattern = context.getPattern();
  const topologyNames = getRabbitMqTopologyNames(configService);
  const retryConfig = getRabbitMqRetryConfig(configService);
  const queueName = topologyNames.queue;

  try {
    await handler();
    channel.ack(originalMsg);
  } catch (error) {
    const retryCount = getRetryCount(originalMsg, queueName);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    const errorStack = error instanceof Error ? error.stack : undefined;

    logger.error(
      `Message processing failed for queue=${queueName}, pattern=${pattern}, retries=${retryCount}: ${errorMessage}`,
      errorStack,
    );

    if (canRetry(originalMsg, queueName, retryConfig.maxRetryCount)) {
      logger.warn(
        `Scheduling retry for message on queue=${queueName}, pattern=${pattern}, nextRetryAttempt=${retryCount + 1}`,
      );
      channel.nack(originalMsg, false, false);
      return;
    }

    logger.error(
      `Retry limit reached for message on queue=${queueName}, pattern=${pattern}, retries=${retryCount}. Moving message to parking lot queue=${topologyNames.dlqQueue}.`,
    );
    publishToParkingLotQueue(channel, originalMsg, topologyNames);
    channel.ack(originalMsg);
  }
}

