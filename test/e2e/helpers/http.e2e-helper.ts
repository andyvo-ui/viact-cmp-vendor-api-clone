import { INestApplication } from '@nestjs/common';
import request from 'supertest';

const E2E_BEARER = 'e2e-test-bearer-token';

/**
 * Return default headers for e2e: Authorization Bearer (required when OAUTH2_BYPASS=true),
 * Content-Type application/json for POST/PATCH, and Accept application/json so response is parsed as JSON.
 */
export function e2eAuthHeaders(): Record<string, string> {
  return {
    Authorization: `Bearer ${E2E_BEARER}`,
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };
}

function ensureResponseBodyJson(res: request.Response): request.Response {
  const raw = res.body ?? res.text;
  if (typeof raw === 'string') {
    try {
      (res as any).body = raw ? JSON.parse(raw) : {};
    } catch {
      (res as any).body = raw;
    }
  }
  return res;
}

/**
 * GET request to app with auth and optional query.
 */
export function getRequest(app: INestApplication, path: string, query?: Record<string, string>) {
  if (!app?.getHttpServer) {
    throw new Error(
      'E2E app not initialized (beforeAll createE2eApp likely failed, e.g. database unreachable). Check Sequelize connection and env.',
    );
  }
  const req = request(app.getHttpServer()).get(path).set(e2eAuthHeaders());
  if (query) {
    req.query(query);
  }
  return req;
}

/**
 * POST request to app with optional body.
 * Response body is normalized to a JSON object when the response is JSON (so res.body is always an object for JSON responses).
 */
export function postRequest(app: INestApplication, path: string, body?: object) {
  if (!app?.getHttpServer) {
    throw new Error(
      'E2E app not initialized (beforeAll createE2eApp likely failed, e.g. database unreachable). Check Sequelize connection and env.',
    );
  }
  return request(app.getHttpServer())
    .post(path)
    .set(e2eAuthHeaders())
    .send(body ?? {})
    .then(ensureResponseBodyJson);
}

/**
 * PATCH request to app with body.
 * Response body is normalized to a JSON object when the response is JSON.
 */
export function patchRequest(app: INestApplication, path: string, body: object) {
  if (!app?.getHttpServer) {
    throw new Error(
      'E2E app not initialized (beforeAll createE2eApp likely failed, e.g. database unreachable). Check Sequelize connection and env.',
    );
  }
  return request(app.getHttpServer())
    .patch(path)
    .set(e2eAuthHeaders())
    .send(body)
    .then(ensureResponseBodyJson);
}

/**
 * DELETE request to app.
 */
export function deleteRequest(app: INestApplication, path: string) {
  if (!app?.getHttpServer) {
    throw new Error(
      'E2E app not initialized (beforeAll createE2eApp likely failed, e.g. database unreachable). Check Sequelize connection and env.',
    );
  }
  return request(app.getHttpServer()).delete(path).set(e2eAuthHeaders());
}

/**
 * Build full path with global API prefix.
 */
export function apiPath(prefix: string, segment: string): string {
  return `/${prefix}/${segment}`.replace(/\/+/g, '/');
}
