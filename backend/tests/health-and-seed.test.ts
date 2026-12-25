import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { parseEnv } from '../src/config/env.js';
import {
  SEED_CITIES,
  SEED_COST_BASELINES,
  SEED_LOCALITIES,
  SEED_SERVICE_CATEGORIES,
  totalMonthlyBaselineInr,
} from '../src/db/seed-data.js';

const testEnv = parseEnv({
  NODE_ENV: 'test',
  PORT: '3000',
  DATABASE_URL: 'postgres://postgres:postgres@localhost:5432/citysphere_test',
  ALLOWED_ORIGINS: 'http://localhost:4200',
});

describe('Phase 5.1 Backend Scaffold', () => {
  it('returns 200 ok on /api/v1/health with X-Request-Id and security headers', async () => {
    const app = createApp({ env: testEnv, pingDatabase: async () => true });
    const res = await request(app).get('/api/v1/health');

    expect(res.status).toBe(200);
    expect(res.headers['x-request-id']).toBeTruthy();
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-powered-by']).toBeUndefined();
    expect(res.body.data.status).toBe('ok');
    expect(res.body.data.database).toBe('ok');
  });

  it('returns 503 degraded on /api/v1/health when database ping fails', async () => {
    const app = createApp({ env: testEnv, pingDatabase: async () => false });
    const res = await request(app).get('/api/v1/health');

    expect(res.status).toBe(503);
    expect(res.body.data.status).toBe('degraded');
    expect(res.body.data.database).toBe('unavailable');
  });

  it('returns ApiError-compatible JSON on unknown routes', async () => {
    const app = createApp({ env: testEnv });
    const res = await request(app).get('/api/v1/does-not-exist');

    expect(res.status).toBe(404);
    expect(res.body.status).toBe(404);
    expect(res.body.code).toBe('NOT_FOUND');
    expect(typeof res.body.message).toBe('string');
    expect(res.body.requestId).toBeTruthy();
  });

  it('rejects missing/wildcard ALLOWED_ORIGINS in prod and missing Gemini key', () => {
    expect(() =>
      parseEnv({
        NODE_ENV: 'production',
        DATABASE_URL: 'postgres://localhost/db',
      }),
    ).toThrow(/ALLOWED_ORIGINS/);

    expect(() =>
      parseEnv({
        NODE_ENV: 'production',
        DATABASE_URL: 'postgres://localhost/db',
        ALLOWED_ORIGINS: '*',
      }),
    ).toThrow(/Wildcard/);

    expect(() =>
      parseEnv({
        NODE_ENV: 'development',
        DATABASE_URL: 'postgres://localhost/db',
        AI_PROVIDER: 'gemini',
        AI_API_KEY: '',
      }),
    ).toThrow(/AI_API_KEY/);
  });

  it('keeps canonical seed data aligned with Phase 4.7 INR baselines', () => {
    expect(SEED_CITIES.map((c) => c.slug)).toEqual([
      'vijayawada',
      'visakhapatnam',
      'guntur',
      'tirupati',
    ]);
    expect(SEED_LOCALITIES.length).toBe(14);
    expect(SEED_SERVICE_CATEGORIES.length).toBe(8);

    const totals = Object.fromEntries(
      SEED_COST_BASELINES.map((row) => [row.citySlug, totalMonthlyBaselineInr(row)]),
    );
    expect(totals).toEqual({
      vijayawada: 16500,
      visakhapatnam: 17500,
      guntur: 14500,
      tirupati: 15000,
    });
  });
});
