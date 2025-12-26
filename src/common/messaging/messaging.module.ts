import { Module, Global } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { IMessageBroker } from '../interfaces/message-broker.interface';
import { RabbitMqBroker } from './rabbitmq-broker';

/**
 * Global messaging module providing interchangeable message broker implementations
 * Use MESSAGE_BROKER_TYPE environment variable to switch implementations
 * Supported values: 'rabbitmq' (default)
 */
@Global()
@Module({
  imports: [ConfigModule],
  providers: [
    RabbitMqBroker,
    {
      provide: 'MESSAGE_BROKER',
      useFactory: (
        configService: ConfigService,
        rabbitMqBroker: RabbitMqBroker,
      ): IMessageBroker => {
        const brokerType = configService
          .get<string>('MESSAGE_BROKER_TYPE', 'rabbitmq')
          .toLowerCase();

        switch (brokerType) {
          case 'rabbitmq':
            return rabbitMqBroker;
          default:
            throw new Error(`Unsupported message broker type: ${brokerType}`);
        }
      },
      inject: [ConfigService, RabbitMqBroker],
    },
  ],
  exports: ['MESSAGE_BROKER'],
})
export class MessagingModule {}
