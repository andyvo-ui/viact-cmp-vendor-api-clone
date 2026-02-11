import { Channel, Message, Options } from 'amqplib';
import {
  DEFAULT_RABBITMQ_MAX_RETRY_COUNT,
  RabbitMqTopologyNames,
} from 'src/config/rabbitmq.config';

interface XDeathHeaderEntry {
  count?: number;
  queue?: string;
  [key: string]: unknown;
}

function getXDeathHeaderEntries(message: Message): XDeathHeaderEntry[] {
  const headers = message.properties.headers ?? {};
  const xDeath = headers['x-death'];
  if (!Array.isArray(xDeath)) {
    return [];
  }
  return xDeath as XDeathHeaderEntry[];
}

export function getRetryCount(message: Message, queueName: string): number {
  const entries = getXDeathHeaderEntries(message);
  if (entries.length === 0) {
    return 0;
  }
  const entryForQueue = entries.find((entry) => entry.queue === queueName);
  if (!entryForQueue || typeof entryForQueue.count !== 'number') {
    return 0;
  }
  return entryForQueue.count;
}

export function canRetry(
  message: Message,
  queueName: string,
  maxRetryCount: number = DEFAULT_RABBITMQ_MAX_RETRY_COUNT,
): boolean {
  const retryCount = getRetryCount(message, queueName);
  return retryCount < maxRetryCount;
}

export function publishToParkingLotQueue(
  channel: Channel,
  message: Message,
  topologyNames: RabbitMqTopologyNames,
): void {
  const headers = message.properties.headers ?? {};
  const publishOptions: Options.Publish = {
    headers,
    persistent: true,
    contentType: message.properties.contentType,
    contentEncoding: message.properties.contentEncoding,
    correlationId: message.properties.correlationId,
    messageId: message.properties.messageId,
    timestamp: message.properties.timestamp,
    type: message.properties.type,
  };

  channel.publish(topologyNames.dlqExchange, topologyNames.queue, message.content, publishOptions);
}

