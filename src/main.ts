import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { Logger } from 'nestjs-pino';
import { AppModule } from './app.module';
import { initializeSentry } from './config/sentry.config';
import { getRabbitMqMicroserviceConfig } from './config/rabbitmq.config';
import * as express from 'express';

process.on('unhandledRejection', (reason: unknown) => {
  // eslint-disable-next-line no-console
  console.error('Unhandled promise rejection:', reason);
});

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });

  // Use Pino logger first so we can log errors
  app.useLogger(app.get(Logger));
  const logger = app.get(Logger);

  const configService = app.get(ConfigService);

  // Connect to RabbitMQ as a microservice for worker controllers (optional)
  // Uses shared configuration to ensure single connection
  const rabbitmqEnabled = configService.get<boolean>('RABBITMQ_ENABLED', false);
  if (rabbitmqEnabled) {
    try {
      app.connectMicroservice(getRabbitMqMicroserviceConfig(configService));
      await Promise.race([
        app.startAllMicroservices(),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('RabbitMQ connection timeout')), 10000),
        ),
      ]);
      logger.log('RabbitMQ microservice connected successfully');
    } catch (error) {
      logger.warn(
        `Failed to connect to RabbitMQ microservice: ${error.message}. Continuing without RabbitMQ.`,
      );
    }
  } else {
    logger.log('RabbitMQ microservice is disabled');
  }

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
  const swaggerApiBaseUrl = configService.get<string>('SWAGGER_API_BASE_URL');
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
    .addServer(swaggerApiBaseUrl ?? '/')
    .build();

  const document = SwaggerModule.createDocument(app, config);

  // Hide all tags and their paths that contain 'CMP'
  // Collect CMP tag names by scanning all operations (NestJS may not populate top-level document.tags)
  const cmpTags = new Set<string>();
  for (const pathItem of Object.values(document.paths)) {
    for (const operation of Object.values(pathItem as Record<string, { tags?: string[] }>)) {
      for (const tag of operation.tags ?? []) {
        if (tag.includes('CMP')) {
          cmpTags.add(tag);
        }
      }
    }
  }
  document.tags = (document.tags ?? []).filter((tag) => !cmpTags.has(tag.name));
  for (const path of Object.keys(document.paths)) {
    for (const method of Object.keys(document.paths[path])) {
      const operation = (document.paths[path] as Record<string, { tags?: string[] }>)[method];
      if (operation.tags?.every((tag) => cmpTags.has(tag))) {
        delete document.paths[path][method as keyof (typeof document.paths)[typeof path]];
      }
    }
    if (Object.keys(document.paths[path]).length === 0) {
      delete document.paths[path];
    }
  }

  SwaggerModule.setup(`${apiPrefix}/swagger-docs`, app, document);

  // Enable CORS
  app.enableCors();

  // Start server
  const port = configService.get<number>('PORT', 3000);
  await app.listen(port);

  logger.log(`Application is running on: http://localhost:${port}`);
  logger.log(`Swagger documentation: http://localhost:${port}/${apiPrefix}/swagger-docs`);
}

bootstrap().catch((error: unknown) => {
  // eslint-disable-next-line no-console
  console.error('Fatal error during NestJS bootstrap:', error);
  process.exit(1);
});
