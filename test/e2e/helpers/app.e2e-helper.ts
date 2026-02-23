import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import * as express from 'express';
import { AppModule } from '../../../src/app.module';

const API_PREFIX = process.env.API_PREFIX || 'api/v1';
const MAX_PAYLOAD_SIZE = 10 * 1024 * 1024; // 10 MB

/**
 * Bootstrap the NestJS app for e2e tests with same config as main (prefix, validation, payload limit).
 * OAUTH2_BYPASS must be set so requests use test user (siteId: XPC, cicSiteId: 1001).
 */
export async function createE2eApp(): Promise<INestApplication> {
  const moduleFixture: TestingModule = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();

  const app = moduleFixture.createNestApplication();

  app.setGlobalPrefix(API_PREFIX);
  app.use(express.json({ limit: MAX_PAYLOAD_SIZE }));
  app.use(express.urlencoded({ limit: MAX_PAYLOAD_SIZE, extended: true }));
  app.use((_req, res, next) => {
    res.setHeader('Content-Type', 'application/json');
    next();
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  await app.init();
  return app;
}

export function getApiPrefix(): string {
  return process.env.API_PREFIX || 'api/v1';
}
