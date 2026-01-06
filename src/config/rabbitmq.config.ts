import { ConfigService } from '@nestjs/config';
import { Transport, RmqOptions } from '@nestjs/microservices';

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
  const frameMax = configService.get<number>('RABBITMQ_FRAME_MAX', 0x6400000); // 100MB default

  return {
    urls: [rabbitmqUrl],
    queue: configService.get<string>('RABBITMQ_QUEUE', 'ai_monitoring_queue'),
    queueOptions: {
      durable: true,
      arguments: {
        'x-queue-type': 'quorum',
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
 * Uses different settings to avoid reply queue acknowledgment issues
 * For emit() operations, we don't need queue or ack settings
 */
export function getRabbitMqClientConfig(configService: ConfigService): RmqOptions {
  const rabbitmqUrl = configService.get<string>('RABBITMQ_URL', 'amqp://admin:admin@localhost:5672');
  const frameMax = configService.get<number>('RABBITMQ_FRAME_MAX', 0x6400000);
  const exchange = configService.get<string>('RABBITMQ_EXCHANGE', 'viact.cmp');

  return {
    transport: Transport.RMQ,
    options: {
      exchange: exchange,
      urls: [rabbitmqUrl],
      queue: configService.get<string>('RABBITMQ_QUEUE', 'ai_monitoring_queue'),
      socketOptions: {
        frameMax: frameMax,
      },
      queueOptions: {
        durable: true,
        arguments: {
          'x-queue-type': 'quorum',
        },
      },
      // No queue needed for emit() - it publishes directly to exchange
      // No noAck setting needed for producer (emit doesn't use reply queues)
    },
  };
}
