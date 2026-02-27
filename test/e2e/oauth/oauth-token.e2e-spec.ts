import { INestApplication } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { AxiosError } from 'axios';
import { of, throwError } from 'rxjs';
import request from 'supertest';
import { createE2eApp, getApiPrefix } from '../helpers/app.e2e-helper';
import { apiPath } from '../helpers/http.e2e-helper';

function buildAxiosResponse(status: number, data: unknown) {
  return {
    data,
    status,
    statusText: String(status),
    headers: {},
    config: { headers: {} as any },
  };
}

function buildAxiosError(status?: number, data?: unknown): AxiosError {
  const error = new AxiosError('Request failed');
  if (status !== undefined) {
    (error as any).response = buildAxiosResponse(status, data ?? {});
  }
  return error;
}

describe('OAuth Token E2E', () => {
  let app: INestApplication;
  let postSpy: jest.SpyInstance;
  const prefix = getApiPrefix();
  const tokenPath = () => apiPath(prefix, 'oauth/token');

  const validBody = {
    grant_type: 'client_credentials',
    client_id: 'test-client',
    client_secret: 'test-secret',
  };

  beforeAll(async () => {
    app = await createE2eApp();
  });

  beforeEach(() => {
    postSpy = jest.spyOn(HttpService.prototype, 'post');
  });

  afterEach(() => {
    postSpy?.mockRestore();
  });

  afterAll(async () => {
    if (app) await app.close();
  });

  describe('OAuth-001: Success', () => {
    it('should return 200 with access_token, token_type, and expires_in when UMS returns 200', async () => {
      const umsResponse = {
        access_token: 'test.access.token',
        token_type: 'Bearer',
        expires_in: 3600,
      };
      postSpy.mockReturnValueOnce(of(buildAxiosResponse(200, umsResponse)));

      const res = await request(app.getHttpServer())
        .post(tokenPath())
        .set('Content-Type', 'application/json')
        .send(validBody);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveProperty('access_token', umsResponse.access_token);
      expect(res.body.data).toHaveProperty('token_type', umsResponse.token_type);
      expect(res.body.data).toHaveProperty('expires_in', umsResponse.expires_in);
    });
  });

  describe('OAuth-002: Validation errors (no UMS call)', () => {
    it('should return 400 when grant_type is missing', async () => {
      const res = await request(app.getHttpServer())
        .post(tokenPath())
        .set('Content-Type', 'application/json')
        .send({ client_id: 'test-client', client_secret: 'test-secret' });

      expect(res.status).toBe(400);
      expect(postSpy).not.toHaveBeenCalled();
    });

    it('should return 400 when client_id is missing', async () => {
      const res = await request(app.getHttpServer())
        .post(tokenPath())
        .set('Content-Type', 'application/json')
        .send({ grant_type: 'client_credentials', client_secret: 'test-secret' });

      expect(res.status).toBe(400);
      expect(postSpy).not.toHaveBeenCalled();
    });

    it('should return 400 when client_secret is missing', async () => {
      const res = await request(app.getHttpServer())
        .post(tokenPath())
        .set('Content-Type', 'application/json')
        .send({ grant_type: 'client_credentials', client_id: 'test-client' });

      expect(res.status).toBe(400);
      expect(postSpy).not.toHaveBeenCalled();
    });

    it('should return 400 when grant_type is not client_credentials', async () => {
      const res = await request(app.getHttpServer())
        .post(tokenPath())
        .set('Content-Type', 'application/json')
        .send({ grant_type: 'password', client_id: 'test-client', client_secret: 'test-secret' });

      expect(res.status).toBe(400);
      expect(postSpy).not.toHaveBeenCalled();
    });
  });

  describe('OAuth-003: UMS returns 401 (invalid credentials)', () => {
    it('should return 401 with UMS message when UMS responds 401', async () => {
      postSpy.mockReturnValueOnce(
        throwError(() => buildAxiosError(401, { message: 'Invalid client credentials' })),
      );

      const res = await request(app.getHttpServer())
        .post(tokenPath())
        .set('Content-Type', 'application/json')
        .send(validBody);

      expect(res.status).toBe(401);
      expect(res.body.msg).toBe('Invalid client credentials');
    });
  });

  describe('OAuth-004: UMS returns 400', () => {
    it('should return 400 with UMS message when UMS responds 400', async () => {
      postSpy.mockReturnValueOnce(
        throwError(() => buildAxiosError(400, { message: 'Bad request' })),
      );

      const res = await request(app.getHttpServer())
        .post(tokenPath())
        .set('Content-Type', 'application/json')
        .send(validBody);

      expect(res.status).toBe(400);
      expect(res.body.msg).toBe('Bad request');
    });
  });

  describe('OAuth-005: UMS returns 403', () => {
    it('should return 403 with UMS message when UMS responds 403', async () => {
      postSpy.mockReturnValueOnce(
        throwError(() => buildAxiosError(403, { message: 'Forbidden' })),
      );

      const res = await request(app.getHttpServer())
        .post(tokenPath())
        .set('Content-Type', 'application/json')
        .send(validBody);

      expect(res.status).toBe(403);
      expect(res.body.msg).toBe('Forbidden');
    });
  });

  describe('OAuth-006: UMS network/timeout error (no response)', () => {
    it('should return 500 when UMS has no response (network error)', async () => {
      postSpy.mockReturnValueOnce(
        throwError(() => buildAxiosError()),
      );

      const res = await request(app.getHttpServer())
        .post(tokenPath())
        .set('Content-Type', 'application/json')
        .send(validBody);

      expect(res.status).toBe(500);
    });
  });
});
