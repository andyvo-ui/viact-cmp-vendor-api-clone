import { ConfigService } from '@nestjs/config';
import { Transport, RmqOptions } from '@nestjs/microservices';

export const DEFAULT_RABBITMQ_EXCHANGE = 'viact.cmp';
export const DEFAULT_RABBITMQ_RETRY_EXCHANGE_SUFFIX = '.retry';
export const DEFAULT_RABBITMQ_DLQ_EXCHANGE_SUFFIX = '.dlq';
export const DEFAULT_RABBITMQ_DELAY_QUEUE_SUFFIX = '.delay';
export const DEFAULT_RABBITMQ_DLQ_QUEUE_SUFFIX = '.dlq';
export const DEFAULT_RABBITMQ_RETRY_HEADER_KEY = 'x-retry-count';
export const DEFAULT_RABBITMQ_MAX_RETRY_COUNT = 3;
export const DEFAULT_RABBITMQ_RETRY_DELAY_MS = 5_000;

export interface RabbitMqTopologyNames {
  exchange: string;
  retryExchange: string;
  dlqExchange: string;
  queue: string;
  delayQueue: string;
  dlqQueue: string;
}

export interface RabbitMqRetryConfig {
  maxRetryCount: number;
  retryDelayMs: number;
  retryHeaderKey: string;
}

export function getRabbitMqTopologyNames(configService: ConfigService): RabbitMqTopologyNames {
  const exchange = configService.get<string>('RABBITMQ_EXCHANGE', DEFAULT_RABBITMQ_EXCHANGE);
  const queue = configService.get<string>('RABBITMQ_QUEUE', 'cmp_insert_queue');
  const retryExchangeSuffix = configService.get<string>(
    'RABBITMQ_RETRY_EXCHANGE_SUFFIX',
    DEFAULT_RABBITMQ_RETRY_EXCHANGE_SUFFIX,
  );
  const dlqExchangeSuffix = configService.get<string>(
    'RABBITMQ_DLQ_EXCHANGE_SUFFIX',
    DEFAULT_RABBITMQ_DLQ_EXCHANGE_SUFFIX,
  );
  const delayQueueSuffix = configService.get<string>(
    'RABBITMQ_DELAY_QUEUE_SUFFIX',
    DEFAULT_RABBITMQ_DELAY_QUEUE_SUFFIX,
  );
  const dlqQueueSuffix = configService.get<string>(
    'RABBITMQ_DLQ_QUEUE_SUFFIX',
    DEFAULT_RABBITMQ_DLQ_QUEUE_SUFFIX,
  );
  return {
    exchange,
    retryExchange: `${exchange}${retryExchangeSuffix}`,
    dlqExchange: `${exchange}${dlqExchangeSuffix}`,
    queue,
    delayQueue: `${queue}${delayQueueSuffix}`,
    dlqQueue: `${queue}${dlqQueueSuffix}`,
  };
}

export function getRabbitMqRetryConfig(configService: ConfigService): RabbitMqRetryConfig {
  return {
    maxRetryCount: parseInt(configService.get<string>(
      'RABBITMQ_MAX_RETRY_COUNT',
      DEFAULT_RABBITMQ_MAX_RETRY_COUNT.toString(),
    ), 10),
    retryDelayMs: parseInt(configService.get<string>(
        'RABBITMQ_RETRY_DELAY_MS',
        DEFAULT_RABBITMQ_RETRY_DELAY_MS.toString(),
      ), 10),
    retryHeaderKey: configService.get<string>(
      'RABBITMQ_RETRY_HEADER_KEY',
      DEFAULT_RABBITMQ_RETRY_HEADER_KEY,
    ),
  };
}

/**
 * Shared RabbitMQ configuration options
 * Ensures all RabbitMQ connections use the same configuration
 */
export interface RabbitMqConfigOptions {
  urls: string[];
  queue: string;
  queueOptions: {
    durable: boolean;
    arguments?: Record<string, any>;
  };
  socketOptions: {
    frameMax: number;
  };
  prefetchCount: number;
  noAck: boolean;
}

/**
 * Get shared RabbitMQ configuration options
 */
export function getRabbitMqOptions(configService: ConfigService): RabbitMqConfigOptions {
  const rabbitmqUrl = configService.get<string>('RABBITMQ_URL', 'amqp://localhost:5672');
  const frameMax = configService.get<number>('RABBITMQ_FRAME_MAX', 0x6400000);
  const topologyNames = getRabbitMqTopologyNames(configService);
  return {
    urls: [rabbitmqUrl],
    queue: topologyNames.queue,
    queueOptions: {
      durable: true,
      arguments: {
        'x-queue-type': 'quorum',
        'x-dead-letter-exchange': topologyNames.retryExchange,
        'x-dead-letter-routing-key': topologyNames.queue,
      },
    },
    socketOptions: {
      frameMax: frameMax,
    },
    prefetchCount: 100,
    noAck: false,
  };
}

/**
 * Get RabbitMQ microservice configuration (for consumers)
 */
export function getRabbitMqMicroserviceConfig(configService: ConfigService): RmqOptions {
  return {
    transport: Transport.RMQ,
    options: getRabbitMqOptions(configService),
  };
}

/**
 * Get RabbitMQ client configuration (for producers)
 */
export function getRabbitMqClientConfig(configService: ConfigService): RmqOptions {
  const baseOptions = getRabbitMqOptions(configService);
  const topologyNames = getRabbitMqTopologyNames(configService);

  return {
    transport: Transport.RMQ,
    options: {
      exchange: topologyNames.exchange,
      urls: baseOptions.urls,
      queue: baseOptions.queue,
      queueOptions: baseOptions.queueOptions,
      socketOptions: baseOptions.socketOptions,
    },
  };
}
