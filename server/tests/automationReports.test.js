process.env.NODE_ENV = 'test';
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import request from 'supertest';
import { setupTestDatabase } from './testDb.js';
import { createApp } from '../src/app.js';
import { automationConfig } from '../src/config/automation.js';
import { signWebhookPayload } from '../src/utils/webhookSignature.js';
import { setN8nTriggerOverride, clearN8nTriggerOverride } from '../src/services/n8n.service.js';

const TEST_SERVICE_SECRET = 'test_automation_service_secret_32_chars';

function extractCookie(res, name) {
  const cookies = res.headers['set-cookie'] || [];
  for (const c of cookies) {
    if (c.startsWith(`${name}=`)) return c.split(';')[0].split('=')[1];
  }
  return null;
}

async function createUser(app, email) {
  const res = await request(app)
    .post('/api/auth/register')
    .send({ fullName: 'Automation Educator', email, password: 'Password123!' });
  const csrf = res.body.data.csrfToken || extractCookie(res, 'sf_csrf');
  const cookieHeader = (res.headers['set-cookie'] || []).map((c) => c.split(';')[0]).join('; ');
  return { csrf, cookieHeader, user: res.body.data.user };
}

test('Phase 6: Automation lifecycle, HMAC webhook auth, replay protection, weekly reports, and notifications', async () => {
  setupTestDatabase();
  automationConfig.serviceAuthSecret = TEST_SERVICE_SECRET;
  const app = createApp();
  const auth = await createUser(app, 'auto@example.com');

  setN8nTriggerOverride(async () => ({ triggered: true, externalExecutionId: 'n8n-exec-1' }));

  const docRes = await request(app)
    .post('/api/documents')
    .set('Cookie', auth.cookieHeader)
    .set('x-csrf-token', auth.csrf)
    .send({
      title: 'SQL Basics',
      subject: 'SQL',
      topic: 'Joins',
      status: 'ready',
      content: 'INNER JOIN returns matching rows from both tables.'
    });

  const autoRes = await request(app)
    .post('/api/automations')
    .set('Cookie', auth.cookieHeader)
    .set('x-csrf-token', auth.csrf)
    .send({
      name: 'Nightly SQL Quiz',
      workflowType: 'document_to_review',
      sourceDocumentId: docRes.body.data.id,
      generationConfiguration: { questionCount: 3 },
      scheduleConfiguration: { frequency: 'daily', hour: 9, minute: 0 }
    });
  assert.equal(autoRes.status, 201);
  const autoId = autoRes.body.data.automation.id;

  const reqKey = crypto.randomUUID();
  const trig1 = await request(app)
    .post(`/api/automations/${autoId}/run`)
    .set('Cookie', auth.cookieHeader)
    .set('x-csrf-token', auth.csrf)
    .send({ requestId: reqKey });
  assert.equal(trig1.status, 202);
  const runId = trig1.body.data.run.id;

  const trigDup = await request(app)
    .post(`/api/automations/${autoId}/run`)
    .set('Cookie', auth.cookieHeader)
    .set('x-csrf-token', auth.csrf)
    .send({ requestId: reqKey });
  assert.equal(trigDup.status, 202);
  assert.equal(trigDup.body.data.deduplicated, true);

  const unauthInternal = await request(app)
    .post(`/api/internal/automation/runs/${runId}/complete`)
    .send({});
  assert.equal(unauthInternal.status, 401);

  const path = `/api/internal/automation/runs/${runId}/complete`;
  const ts = String(Math.floor(Date.now() / 1000));
  const nonce = crypto.randomUUID();
  const body = { status: 'awaiting_human_review' };
  const sig = signWebhookPayload({
    secret: TEST_SERVICE_SECRET,
    method: 'POST',
    path,
    timestamp: ts,
    nonce,
    body
  });

  const signedComplete = await request(app)
    .post(path)
    .set('x-webhook-timestamp', ts)
    .set('x-webhook-nonce', nonce)
    .set('x-webhook-signature', sig)
    .send(body);
  assert.equal(signedComplete.status, 200);
  assert.equal(signedComplete.body.data.run.status, 'awaiting_human_review');

  const replayRes = await request(app)
    .post(path)
    .set('x-webhook-timestamp', ts)
    .set('x-webhook-nonce', nonce)
    .set('x-webhook-signature', sig)
    .send(body);
  assert.equal(replayRes.status, 401);

  const repRes = await request(app)
    .post('/api/reports/weekly/generate')
    .set('Cookie', auth.cookieHeader)
    .set('x-csrf-token', auth.csrf)
    .send({});
  assert.equal(repRes.status, 201);

  const notifRes = await request(app)
    .get('/api/notifications')
    .set('Cookie', auth.cookieHeader);
  assert.equal(notifRes.status, 200);
  assert.ok(notifRes.body.data.notifications.length >= 2);

  clearN8nTriggerOverride();
});
