import { Injectable, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { ClientProxy, ClientProxyFactory } from '@nestjs/microservices';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import {
  IMessageBroker,
  PublishOptions,
  SubscribeOptions,
  MessageContext,
} from '../interfaces/message-broker.interface';
import { getRabbitMqClientConfig } from 'src/config/rabbitmq.config';

/**
 * RabbitMQ implementation of IMessageBroker
 * Wraps NestJS ClientProxy for RabbitMQ communication
 */
@Injectable()
export class RabbitMqBroker implements IMessageBroker, OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RabbitMqBroker.name);
  private client: ClientProxy;

  constructor(private readonly configService: ConfigService) {}

  async onModuleInit(): Promise<void> {
    // Use client-specific configuration for producer (no queue, no ack needed)
    // This avoids reply queue acknowledgment issues with emit()
    const rabbitMqClientConfig = getRabbitMqClientConfig(this.configService);
    this.client = ClientProxyFactory.create(rabbitMqClientConfig as any);
    await this.client.connect();
    this.logger.log('RabbitMQ broker connected (producer connection)');
  }

  async onModuleDestroy(): Promise<void> {
    if (this.client) {
      await this.client.close();
      this.logger.log('RabbitMQ broker disconnected');
    }
  }

  async publish<T = any>(pattern: string, data: T, options?: PublishOptions): Promise<void> {
    this.logger.log(`[PUBLISH] Starting publish to pattern: ${pattern}`);

    if (!this.client) {
      this.logger.error('[PUBLISH] Client is not initialized');
      throw new Error('RabbitMQ client is not initialized');
    }

    try {
      this.logger.log(
        `[PUBLISH] Emitting message to pattern: ${pattern}, data size: ${JSON.stringify(data).length} bytes`,
      );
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
