import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { Logger } from 'nestjs-pino';
import { AppModule } from './app.module';
import { initializeSentry } from './config/sentry.config';
import { getRabbitMqMicroserviceConfig } from './config/rabbitmq.config';
import * as express from 'express';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });

  // Connect to RabbitMQ as a microservice for worker controllers
  // Uses shared configuration to ensure single connection
  const configService = app.get(ConfigService);
  app.connectMicroservice(getRabbitMqMicroserviceConfig(configService));
  await app.startAllMicroservices();

  // Use Pino logger
  app.useLogger(app.get(Logger));

  // Initialize Sentry
  initializeSentry(configService);

  // Set global prefix
  const apiPrefix = configService.get<string>('API_PREFIX', 'api/v1.0.0');
  app.setGlobalPrefix(apiPrefix);

  // Set payload size limit
  const maxPayloadSize = configService.get<number>('MAX_PAYLOAD_SIZE', 10485760);
  app.use(express.json({ limit: maxPayloadSize }));
  app.use(express.urlencoded({ limit: maxPayloadSize, extended: true }));

  // Enable validation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Swagger setup
  const config = new DocumentBuilder()
    .setTitle('Viact CMP Provider API')
    .setDescription('API documentation for Viact CMP Provider')
    .setVersion('1.0')
    .addBearerAuth()
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'UMS Auth',
        description: 'UMS (User Management System) authentication using Bearer token. Token is validated via UMS token introspection endpoint.',
        in: 'header',
      },
      'ums-auth',
    )
    .addTag('OAuth', 'OAuth2 authentication endpoints')
    .addTag('Users', 'User management endpoints')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup(`${apiPrefix}/swagger-docs`, app, document);

  // Enable CORS
  app.enableCors();

  // Start server
  const port = configService.get<number>('PORT', 3000);
  await app.listen(port);

  const logger = app.get(Logger);
  logger.log(`Application is running on: http://localhost:${port}`);
  logger.log(`Swagger documentation: http://localhost:${port}/${apiPrefix}/swagger-docs`);
}

bootstrap();
