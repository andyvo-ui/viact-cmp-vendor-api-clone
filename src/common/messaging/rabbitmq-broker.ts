import { Injectable, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { ClientProxy, ClientProxyFactory } from '@nestjs/microservices';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { Channel, Connection, Options, connect } from 'amqplib';
import {
  IMessageBroker,
  PublishOptions,
  SubscribeOptions,
  MessageContext,
} from '../interfaces/message-broker.interface';
import {
  RabbitMqTopologyNames,
  getRabbitMqClientConfig,
  getRabbitMqOptions,
  getRabbitMqRetryConfig,
  getRabbitMqTopologyNames,
} from 'src/config/rabbitmq.config';

/**
 * RabbitMQ implementation of IMessageBroker
 * Wraps NestJS ClientProxy for RabbitMQ communication
 */
@Injectable()
export class RabbitMqBroker implements IMessageBroker, OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RabbitMqBroker.name);
  private client: ClientProxy;
  private topologyInitialized = false;

  constructor(private readonly configService: ConfigService) {}

  async onModuleInit(): Promise<void> {
    // Use client-specific configuration for producer (no queue, no ack needed)
    // This avoids reply queue acknowledgment issues with emit()
    const rabbitMqClientConfig = getRabbitMqClientConfig(this.configService);
    this.client = ClientProxyFactory.create(rabbitMqClientConfig as any);
    await this.client.connect();
    this.logger.log('RabbitMQ broker connected (producer connection)');
    await this.initializeRabbitMqTopology();
  }

  async onModuleDestroy(): Promise<void> {
    if (this.client) {
      await this.client.close();
      this.logger.log('RabbitMQ broker disconnected');
    }
  }

  private async initializeRabbitMqTopology(): Promise<void> {
    if (this.topologyInitialized) {
      return;
    }

    const rabbitmqUrl = this.configService.get<string>('RABBITMQ_URL', 'amqp://localhost:5672');
    const topologyNames: RabbitMqTopologyNames = getRabbitMqTopologyNames(this.configService);
    let connection: Connection | undefined;
    try {
      connection = await connect(rabbitmqUrl);
      const channel: Channel = await connection.createChannel();

      await this.assertMainExchangeAndQueueBinding(channel, topologyNames);
      await this.assertRetryExchangeAndDelayQueue(channel, topologyNames);
      await this.assertDeadLetterExchangeAndQueue(channel, topologyNames);

      this.logger.log(
        `RabbitMQ topology initialized. mainQueue=${topologyNames.queue}, delayQueue=${topologyNames.delayQueue}, dlqQueue=${topologyNames.dlqQueue}`,
      );
      this.topologyInitialized = true;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unknown error while initializing topology';
      const stack = error instanceof Error ? error.stack : undefined;
      this.logger.error(`Failed to initialize RabbitMQ topology: ${message}`, stack);
      throw error;
    } finally {
      if (connection) {
        await connection.close();
      }
    }
  }

  private async assertMainExchangeAndQueueBinding(
    channel: Channel,
    topologyNames: RabbitMqTopologyNames,
  ): Promise<void> {
    const options = getRabbitMqOptions(this.configService);
    await channel.assertExchange(topologyNames.exchange, 'topic', { durable: true });
    await channel.assertQueue(topologyNames.queue, {
      durable: options.queueOptions.durable,
      arguments: options.queueOptions.arguments,
    });
    await channel.bindQueue(topologyNames.queue, topologyNames.exchange, topologyNames.queue);
  }

  private async assertRetryExchangeAndDelayQueue(
    channel: Channel,
    topologyNames: RabbitMqTopologyNames,
  ): Promise<void> {
    const retryConfig = getRabbitMqRetryConfig(this.configService);
    const exchangeOptions: Options.AssertExchange = { durable: true };
    await channel.assertExchange(topologyNames.retryExchange, 'direct', exchangeOptions);

    const delayQueueArguments: Options.AssertQueue['arguments'] = {
      'x-message-ttl': retryConfig.retryDelayMs,
      'x-dead-letter-exchange': topologyNames.exchange,
      'x-dead-letter-routing-key': topologyNames.queue,
    };

    await channel.assertQueue(topologyNames.delayQueue, {
      durable: true,
      arguments: delayQueueArguments,
    });

    await channel.bindQueue(topologyNames.delayQueue, topologyNames.retryExchange, topologyNames.queue);
  }

  private async assertDeadLetterExchangeAndQueue(
    channel: Channel,
    topologyNames: RabbitMqTopologyNames,
  ): Promise<void> {
    const exchangeOptions: Options.AssertExchange = { durable: true };
    await channel.assertExchange(topologyNames.dlqExchange, 'direct', exchangeOptions);

    await channel.assertQueue(topologyNames.dlqQueue, {
      durable: true,
    });

    await channel.bindQueue(topologyNames.dlqQueue, topologyNames.dlqExchange, topologyNames.queue);
  }

  async publish<T = any>(pattern: string, data: T, options?: PublishOptions): Promise<void> {
    if (!this.client) {
      throw new Error('RabbitMQ client is not initialized');
    }

    try {
      await firstValueFrom(this.client.emit(pattern, data));
      this.logger.log(`[PUBLISH] Successfully published message to pattern: ${pattern}`);
    } catch (error) {
      this.logger.error(
        `[PUBLISH] Failed to publish message to pattern ${pattern}: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  async subscribe<T = any>(
    pattern: string,
    handler: (data: T, context: MessageContext) => Promise<void>,
    options?: SubscribeOptions,
  ): Promise<void> {
    this.logger.warn(
      `subscribe() called for pattern: ${pattern}. In NestJS microservices, subscriptions should be handled using @MessagePattern decorators in controllers. This method is provided for interface compliance only.`,
    );
    throw new Error(
      'Subscriptions should be implemented using @MessagePattern decorators in controllers, not through the broker interface.',
    );
  }
}
