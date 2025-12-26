/**
 * Message context passed to subscription handlers
 */
export interface MessageContext {
  [key: string]: any;
}

/**
 * Options for publishing messages
 */
export interface PublishOptions {
  [key: string]: any;
}

/**
 * Options for subscribing to messages
 */
export interface SubscribeOptions {
  [key: string]: any;
}

/**
 * Interface for message broker implementations
 * Provides abstraction for different message broker backends (RabbitMQ, MQTT, etc.)
 */
export interface IMessageBroker {
  /**
   * Publishes a message to a pattern/topic
   * @param pattern - Message pattern or topic name
   * @param data - Message payload
   * @param options - Optional publishing options
   */
  publish<T = any>(pattern: string, data: T, options?: PublishOptions): Promise<void>;

  /**
   * Subscribes to a message pattern/topic
   * Note: In NestJS, subscriptions are typically handled using @MessagePattern decorators
   * @param pattern - Message pattern or topic name
   * @param handler - Handler function to process received messages
   * @param options - Optional subscription options
   */
  subscribe<T = any>(
    pattern: string,
    handler: (data: T, context: MessageContext) => Promise<void>,
    options?: SubscribeOptions,
  ): Promise<void>;
}
