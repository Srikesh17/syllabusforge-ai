process.env.NODE_ENV = 'test';
import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { setupTestDatabase } from './testDb.js';
import { createApp } from '../src/app.js';

test('Phase 7: Liveness, readiness, X-Request-Id header, and security headers', async () => {
  setupTestDatabase();
  const app = createApp();

  const liveRes = await request(app).get('/api/health/live');
  assert.equal(liveRes.status, 200);
  assert.equal(liveRes.body.data.status, 'alive');
  assert.ok(liveRes.headers['x-request-id']);
  assert.ok(liveRes.headers['x-content-type-options']);

  const readyRes = await request(app).get('/api/health/ready');
  assert.equal(readyRes.status, 200);
  assert.equal(readyRes.body.data.status, 'ready');
  assert.equal(readyRes.body.data.database, 'connected');

  const healthRes = await request(app).get('/api/health');
  assert.equal(healthRes.status, 200);
  assert.equal(healthRes.body.data.features.analyticsEnabled, true);
  assert.equal(healthRes.body.data.features.humanReviewEnabled, true);
  assert.equal(healthRes.body.data.features.assessmentExportEnabled, true);
});
